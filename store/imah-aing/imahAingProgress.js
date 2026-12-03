import { canSaveProgressStep } from '~/constant/imah-aing-status'
import { UPLOAD_TIMEOUT_MS } from '~/constant/upload'
import delay from '~/utils/delay'

const MOCK_UPLOAD_DELAY_MS = 1500

// Data tersimpan Update Progress mode data contoh per ID usulan, hanya di memori (hilang saat reload).
// shortcut: data asli dibaca dari `aid_realization` dan belum bisa disimpan; PUT menyusul (#256 T7).
export const state = () => ({
  /** { [complaintId]: [filesBuktiTransfer, filesTahap1, filesTahap2, filesTahap3] } */
  records: {},
})

export const mutations = {
  INIT_RECORD(state, { id, steps }) {
    if (!state.records[id]) {
      state.records = { ...state.records, [id]: steps.map((files) => [...files]) }
    }
  },
  SET_STEP(state, { id, step, files }) {
    const stored = files.map(({ name, type, size, url }) => ({ name, type, size, url }))
    const next = state.records[id].map((saved, i) => (i === step ? stored : saved))
    state.records = { ...state.records, [id]: next }
  },
  RESET_STATE(state) {
    Object.values(state.records)
      .flat(2)
      .filter((file) => file.url?.startsWith('blob:'))
      .forEach((file) => URL.revokeObjectURL(file.url))
    state.records = {}
  },
}

export const actions = {
  /**
   * Unggah satu berkas, kembalikan URL-nya. Mode data contoh tidak mengirim apa pun:
   * berkas yang namanya mengandung "gagal" gagal pada percobaan pertama.
   */
  async uploadFile({ dispatch }, { file, mock, attempt }) {
    if (mock) {
      await delay(MOCK_UPLOAD_DELAY_MS)
      if (attempt === 1 && /gagal/i.test(file.name)) {
        throw new Error('Simulasi upload gagal. Tekan tombol coba lagi.')
      }
      return URL.createObjectURL(file)
    }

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

  /** @returns {boolean} false bila urutan dilanggar, berkas belum siap, atau tidak ada perubahan */
  saveStep({ state, commit }, { id, step, files }) {
    const saved = state.records[id]
    if (!saved || !canSaveProgressStep(saved, step, files)) {
      return false
    }
    commit('SET_STEP', { id, step, files })
    return true
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
}
