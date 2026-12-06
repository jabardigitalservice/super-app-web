import { UPLOAD_TIMEOUT_MS } from '~/constant/upload'

// Upload per berkas dan submit realisasi (bukti transfer + Tahap 1-3) ke BE.
export const state = () => ({})

export const mutations = {}

const isUnauthorizedError = (error) =>
  error?.response?.status === 401 ||
  (error?.response?.status === 403 && /unauthorized|token/i.test(error?.response?.data?.message || ''))

/**
 * Map BE error 400/403/404/422 to user message.
 * @param {object} error - axios error
 * @returns {string} pesan user
 */
function mapRealizationError(error) {
  if (!error?.response) return error?.message || 'Gagal menyimpan ke server'
  const status = error.response.status
  const data = error.response.data
  const message = data?.message || ''

  if (status === 403) {
    if (/not allowed|pemilik/i.test(message)) return 'Anda tidak diizinkan mengubah usulan ini'
    return 'Akses ditolak'
  }
  if (status === 404) return 'Usulan tidak ditemukan'
  if (status === 422) {
    // validasi field: ambil detail pertama
    const detail = data?.errors?.[0]?.message || message
    return detail || 'Data tidak valid'
  }
  if (status === 400) return message || 'Permintaan tidak valid'
  return message || 'Gagal menyimpan ke server'
}

export const actions = {
  /**
   * Upload satu berkas ke /file/upload.
   * @returns {string} URL file dari server
   * @throws {Error} bila gagal
   */
  async uploadFile({ dispatch }, file) {
    const data = await dispatch('imahAingForm/convertFileToBase64', file, { root: true })
    const response = await this.$gatewayPartnerAPI.post('/file/upload', {
      name: file.name,
      isConfidental: false,
      mimeType: file.type,
      roles: ['admin', 'rw'],
      data,
    }, { timeout: UPLOAD_TIMEOUT_MS })
    const path = response.data?.data?.path
    if (!path) throw new Error('upload_failed')
    return `${this.$config.urlFile}/${path}`
  },

  /**
   * Simpan Bukti Transfer (step 0) ke BE.
   * @param {object} payload - { complaintId, file: { name, url, type, size } }
   * @returns {object} aid_realization dari respons BE
   * @throws {Error} bila gagal (401 → 'SESSION_EXPIRED', lainnya pesan error)
   */
  async saveTransferProof({ rootState }, { complaintId, file }) {
    const metaToken = rootState.imahAingHistory.metaPayload?.token || ''
    const payload = {
      file_name: file.name,
      file_url: file.url,
      mime_type: file.type || undefined,
      file_size: file.size > 0 ? file.size : undefined,
    }

    try {
      const response = await this.$gatewayPartnerMainAPI.put(
        `/aduan/complaint-batches/complaints/${complaintId}/realization/transfer-proof`,
        payload,
        { headers: metaToken ? { Authorization: `Bearer ${metaToken}` } : {} }
      )
      return response.data?.data
    } catch (error) {
      if (isUnauthorizedError(error)) {
        const sessionError = new Error('SESSION_EXPIRED')
        sessionError.isSessionExpired = true
        throw sessionError
      }
      const userMessage = mapRealizationError(error)
      const mappedError = new Error(userMessage)
      mappedError.originalError = error
      throw mappedError
    }
  },

  /**
   * Simpan Tahap 1/2/3 (step 1-3) ke BE.
   * @param {object} payload - { complaintId, stage: 1|2|3, photos: [{ name, url, type, size }] }
   * @returns {object} aid_realization dari respons BE
   * @throws {Error} bila gagal (401 → 'SESSION_EXPIRED', lainnya pesan error)
   */
  async saveProgressStage({ rootState }, { complaintId, stage, photos }) {
    const metaToken = rootState.imahAingHistory.metaPayload?.token || ''
    const payload = {
      stage,
      photos: photos.map((p) => ({
        file_name: p.name,
        file_url: p.url,
        mime_type: p.type || undefined,
        file_size: p.size > 0 ? p.size : undefined,
      })),
    }

    try {
      const response = await this.$gatewayPartnerMainAPI.put(
        `/aduan/complaint-batches/complaints/${complaintId}/realization/progress`,
        payload,
        { headers: metaToken ? { Authorization: `Bearer ${metaToken}` } : {} }
      )
      return response.data?.data
    } catch (error) {
      if (isUnauthorizedError(error)) {
        const sessionError = new Error('SESSION_EXPIRED')
        sessionError.isSessionExpired = true
        throw sessionError
      }
      const userMessage = mapRealizationError(error)
      const mappedError = new Error(userMessage)
      mappedError.originalError = error
      throw mappedError
    }
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
}