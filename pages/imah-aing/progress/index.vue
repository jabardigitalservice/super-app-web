<template>
  <div class="min-h-screen bg-white dark:bg-dark-emphasis-low md:bg-gray-50 md:dark:bg-dark-emphasis-low">
    <div class="md:py-8 md:px-4">
      <div
        class="md:border md:border-gray-300 md:rounded-lg md:max-w-[650px] md:mx-auto md:bg-white md:dark:border-dark-emphasis-medium md:dark:bg-dark-emphasis-low"
      >
        <h1 class="px-4 pt-4 md:px-7 md:pt-5 uppercase font-roboto font-bold text-[20px] dark:text-dark-emphasis-high">
          Progres Perbaikan
        </h1>

        <hr class="mt-4 md:mt-5 dark:border-dark-emphasis-medium" />

        <!-- Memuat -->
        <div v-if="isLoading" class="space-y-3 animate-pulse px-4 py-4 md:px-7 md:py-5">
          <div v-for="n in 5" :key="n" class="h-4 bg-gray-200 rounded dark:bg-dark-emphasis-medium" />
        </div>

        <!-- Gagal muat -->
        <div v-else-if="loadError" class="flex flex-col items-start gap-3 px-4 py-4 md:px-7 md:py-5">
          <p role="alert" class="text-sm text-red-700 dark:text-red-400">{{ loadError }}</p>
          <div class="flex gap-2">
            <Button variant="primary" @click="loadItem">Coba Lagi</Button>
            <Button variant="secondary" @click="backToHistory(false)">Kembali</Button>
          </div>
        </div>

        <template v-else-if="shownItem && saved">
          <ImahAingMockBanner v-if="isMock" class="mx-4 mt-4 md:mx-7" />
          <ImahAingProgress
            :key="shownItem.complaint_id"
            :item="shownItem"
            :saved="saved"
            :mock="isMock"
            @back="backToHistory"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex'
import { decryptMetaQueryParam } from '~/utils/decode-meta'
import {
  getImahAingStatusKey,
  canUpdateProgressStatus,
  getProgressFromAidRealization,
  getAidRealizationStatusKey
} from '~/constant/imah-aing-status'
import { isImahAingSelfItem, isImahAingOwnerItem } from '~/constant/imah-aing-sanggah'
import { isImahAingMock, IMAH_AING_MOCK_ITEMS } from '~/constant/imah-aing-mock-data'

export default {
  name: 'ImahAingProgressPage',
  middleware: 'imah-aing-access',
  data() {
    return {
      /** Detail usulan asli, hanya diisi setelah lolos cek pemilik */
      detail: null,
      isLoading: false,
      loadError: ''
    }
  },
  computed: {
    ...mapState('imahAingHistory', ['authToken', 'metaPayload']),
    ...mapState('imahAingProgress', ['records']),
    isMock() {
      return isImahAingMock(this.$route.query)
    },
    complaintId() {
      const { id } = this.$route.query
      return Array.isArray(id) ? id[0] : id
    },
    mockItem() {
      if (!this.isMock) return null
      const found = IMAH_AING_MOCK_ITEMS.find((item) => item.complaint_id === this.complaintId)
      return found && canUpdateProgressStatus(getImahAingStatusKey(found)) ? found : null
    },
    shownItem() {
      return this.isMock ? this.mockItem : this.detail
    },
    saved() {
      if (!this.shownItem) return null
      return this.isMock
        ? this.records[this.mockItem.complaint_id]
        : getProgressFromAidRealization(this.detail.aid_realization)
    }
  },
  watch: {
    // Sama dengan halaman riwayat: ganti mode tanpa remount → muat ulang penuh
    isMock() {
      window.location.reload()
    }
  },
  async mounted() {
    if (this.isMock) {
      // Id tidak dikenal atau status tidak memenuhi → riwayat
      if (!this.mockItem) {
        this.backToHistory(true)
        return
      }
      this.INIT_RECORD({ id: this.mockItem.complaint_id, steps: this.mockItem.progress })
      return
    }

    this.RESET_STATE()
    this.isLoading = true

    const { meta } = this.$route.query
    const metaStr = Array.isArray(meta) ? meta[0] : meta
    const decoded = metaStr
      ? await decryptMetaQueryParam(metaStr, this.$config.metadataSecret)
      : null

    if (!decoded || !decoded.token) {
      this.backToHistory(true)
      return
    }
    this.SET_META_PAYLOAD(decoded)

    await this.loadItem()
  },
  methods: {
    ...mapActions('imahAingHistory', ['fetchDetail', 'setAuthToken']),
    ...mapMutations('imahAingHistory', ['SET_META_PAYLOAD']),
    ...mapMutations('imahAingProgress', ['INIT_RECORD', 'RESET_STATE']),

    async loadItem() {
      if (!this.complaintId) {
        this.backToHistory(true)
        return
      }

      this.isLoading = true
      this.loadError = ''

      // Di sini, bukan di mounted: "Coba Lagi" ikut mengambil ulang token yang gagal
      if (!this.authToken) {
        try {
          const token = await this.$getToken('client_credentials')
          this.setAuthToken(token)
        } catch (error) {
          // eslint-disable-next-line no-console
          console.error('Failed to get token:', error)
        }
      }

      try {
        const detail = await this.fetchDetail(this.complaintId)

        // Guard: usulan tidak ada / bukan pemilik (pola halaman sanggah)
        if (
          !detail ||
          !isImahAingSelfItem(detail, this.metaPayload) ||
          !isImahAingOwnerItem(detail, this.metaPayload)
        ) {
          this.backToHistory(true)
          return
        }

        // BE mengosongkan field ini bila batch belum selesai atau gagal dibaca:
        // jangan tampilkan form kosong seolah belum ada unggahan
        if (!detail.aid_realization) {
          this.loadError = 'Data realisasi untuk usulan ini belum tersedia.'
          return
        }

        const statusKey = getAidRealizationStatusKey(detail.aid_realization)
        if (!canUpdateProgressStatus(statusKey)) {
          this.backToHistory(true)
          return
        }

        this.detail = { ...detail, latest_complaint_status: { id: statusKey } }
      } catch (error) {
        this.loadError =
          error?.response?.data?.message || error.message || 'Gagal memuat data usulan'
      } finally {
        this.isLoading = false
      }
    },

    backToHistory(replace = false) {
      const { id, ...query } = this.$route.query
      const target = { path: '/imah-aing', query }
      return replace === true ? this.$router.replace(target) : this.$router.push(target)
    }
  }
}
</script>
