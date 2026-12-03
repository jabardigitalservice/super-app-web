<template>
  <div class="min-h-screen bg-white dark:bg-dark-emphasis-low md:bg-gray-50 md:dark:bg-dark-emphasis-low">
    <!-- Mobile: full-width | Desktop: centered card -->
    <div class="md:py-8 md:px-4">
      <div
        class="md:border md:border-gray-300 md:rounded-lg md:max-w-[650px] md:mx-auto md:bg-white md:dark:border-dark-emphasis-medium md:dark:bg-dark-emphasis-low"
      >
        <!-- Heading H1-D pattern -->
        <h1 class="px-4 pt-4 md:px-7 md:pt-5 uppercase font-roboto font-bold text-[20px]">
          Riwayat Ajuan
        </h1>

        <hr class="mt-4 md:mt-5 dark:border-dark-emphasis-medium" />

        <div class="px-4 py-4 md:px-7 md:py-5">
          <ImahAingMockBanner v-if="isMock" class="mb-4" />

          <!-- Add new submission -->
          <div class="flex justify-end mb-4">
            <Button v-if="canAddUsulan" variant="primary" @click="goToForm">
              + Tambah
            </Button>
          </div>

          <!-- Loading skeleton -->
          <ImahAingHistorySkeleton v-if="isLoading" />

          <!-- Empty state -->
          <ImahAingHistoryNoData v-else-if="!isLoading && listItems.length === 0" />

          <!-- List -->
          <div v-else class="flex flex-col gap-3 md:gap-4">
            <ImahAingHistoryListItem
              v-for="item in listItems"
              :key="item.id"
              :item="item"
              :selected="selectedIds.includes(item.id)"
              :can-edit="canEdit(item)"
              :can-sanggah="canSanggah(item)"
              :can-update-progress="canUpdateProgress(item)"
              :is-self-item="isSelfItem(item)"
              :proposer-role="item.proposer?.role || ''"
              :proposer-name="item.proposer?.name || ''"
              @toggle="toggleSelect(item.id)"
              @click="openPreview(item)"
              @edit="editUsulan(item)"
              @sanggah="sanggahUsulan(item)"
              @update-progress="updateProgress(item)"
              @show-info="showEditInfo"
            />

            <!-- Load more -->
            <div v-if="!isMock && hasMore" class="text-center py-4">
              <Button
                variant="secondary"
                :loading="status === 'LOADING'"
                @click="loadMore"
              >
                Muat Lebih Banyak
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Floating bottom bar — mobile full-width, desktop centered -->
    <div
      v-if="!isMock && selectedIds.length > 0"
      class="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] z-10 dark:bg-dark-emphasis-low dark:border-dark-emphasis-medium md:max-w-[650px] md:mx-auto md:left-1/2 md:-translate-x-1/2 md:rounded-t-xl md:border md:border-b-0 md:shadow-lg"
    >
      <Button
        variant="danger"
        class="w-full !justify-center"
        :loading="isCancelling"
        @click="confirmCancel"
      >
        Batalkan Pengajuan ({{ selectedIds.length }})
      </Button>
    </div>

    <!-- Preview Modal -->
    <ImahAingHistoryPreviewModal
      v-if="!isMock"
      :open="previewOpen"
      :item="previewItem"
      :is-self-item="previewItem ? isSelfItem(previewItem) : true"
      @close="previewOpen = false"
    />

    <!-- Info snackbar for edit restriction -->
    <div
      v-if="showInfoSnackbar"
      class="fixed bottom-20 left-4 right-4 z-20 md:max-w-[650px] md:mx-auto md:left-1/2 md:-translate-x-1/2 md:right-auto md:w-[calc(650px-2rem)] bg-gray-700 text-white text-sm rounded-lg px-4 py-3 shadow-lg"
    >
      {{ infoSnackbarText }}
    </div>

    <!-- Cancel Confirmation Dialog -->
    <BaseDialog
      :show-popup="showCancelDialog"
      title="Batalkan Pengajuan"
      label-button-approve="Ya, Batalkan"
      label-button-reject="Batal"
      @close="showCancelDialog = false"
      @reject="showCancelDialog = false"
      @submit="handleCancel"
    >
      Apakah wargi yakin ingin melakukan pembatalan usulan?
      <br /><br />
      Jika wargi ingin melakukan perubahan atau memperbaiki data, silakan gunakan fitur
      <b>Edit</b> terlebih dahulu. Pastikan data yang diubah sudah sesuai sebelum
      melanjutkan proses.
      <br /><br />
      <span class="text-red-600 font-bold dark:text-red-400">Perlu diperhatikan:</span>
      setelah usulan dibatalkan, untuk saat ini usulan tersebut belum dapat diajukan
      kembali. 🙏
    </BaseDialog>
  </div>
</template>

<script>
import { mapState, mapActions, mapMutations } from 'vuex'
import { decryptMetaQueryParam } from '~/utils/decode-meta'
import { getImahAingStatusKey, canSanggahStatus, canUpdateProgressStatus } from '~/constant/imah-aing-status'
import { isImahAingMock, IMAH_AING_MOCK_ITEMS } from '~/constant/imah-aing-mock-data'
import { isImahAingSelfItem, isImahAingOwnerItem, canAppealItem } from '~/constant/imah-aing-sanggah'

const EDIT_INFO_TEXT =
  'Usulan hanya dapat di-update oleh Pengusul. Proses Update hanya berlaku selama Usulan masih dalam status Menunggu Verifikasi Data atau Tahap Verifikasi.'

export default {
  middleware: 'imah-aing-access',
  data() {
    return {
      previewOpen: false,
      previewItem: null,
      showCancelDialog: false,
      showInfoSnackbar: false,
      infoSnackbarText: EDIT_INFO_TEXT,
      infoSnackbarTimer: null,
      decodedMeta: null
    }
  },
  computed: {
    ...mapState('imahAingHistory', ['items', 'selectedIds', 'pagination', 'status', 'errorMessage', 'authToken', 'metaPayload']),
    isMock() {
      return isImahAingMock(this.$route.query)
    },
    // Data contoh tidak pernah masuk store riwayat, jadi tidak bisa tercampur data asli
    listItems() {
      return this.isMock ? IMAH_AING_MOCK_ITEMS : this.items
    },
    isLoading() {
      return !this.isMock && this.status === 'LOADING' && this.pagination.page === 1
    },
    isCancelling() {
      return this.status === 'CANCELLING'
    },
    hasMore() {
      return this.pagination.hasMore
    },
    isWarga() {
      return (this.metaPayload?.role || '').trim().toLowerCase() === 'warga'
    },
    // Warga hanya boleh mengajukan usulan baru ketika seluruh usulannya sudah
    // dibatalkan. Semua guard di bawah fail-closed: saat ragu, tombol disembunyikan.
    canAddUsulan() {
      if (this.isMock) return false
      if (!this.isWarga) return true
      // Status transisi (IDLE / LOADING / ERROR / CANCELLING) belum bisa dipercaya.
      if (this.status !== 'SUCCESS') return false
      // `every` mengembalikan true pada array kosong — tutup lubang itu.
      if (this.items.length === 0) return false
      // Halaman berikutnya belum dimuat → belum tahu status seluruh usulan.
      if (this.items.length < this.pagination.total) return false
      return this.items.every((item) => getImahAingStatusKey(item) === 'canceled')
    }
  },
  watch: {
    // Ganti mode tanpa remount → muat ulang penuh: guard jalan lagi, state kedua mode tidak tercampur
    isMock() {
      window.location.reload()
    }
  },
  async mounted() {
    // Mode data contoh: tanpa meta, token, maupun request API
    if (this.isMock) return
    this.$store.commit('imahAingProgress/RESET_STATE')

    // Dekripsi meta query param (async — Web Crypto). Sebelumnya di created(),
    // dipindah ke sini karena decrypt tidak bisa di-await di created().
    const { meta } = this.$route.query
    const metaStr = Array.isArray(meta) ? meta[0] : meta
    const decoded = metaStr
      ? await decryptMetaQueryParam(metaStr, this.$config.metadataSecret)
      : null

    if (decoded) {
      this.SET_META_PAYLOAD(decoded)
      this.decodedMeta = decoded
    }

    // Guard #1 — tidak ada token dari meta → redirect ke form
    if (!decoded || !decoded.token) {
      this.redirectToForm()
      return
    }

    // Dapatkan token dari Keycloak (sama seperti form page)
    if (!this.authToken) {
      try {
        const token = await this.$getToken('client_credentials')
        this.$store.dispatch('imahAingHistory/setAuthToken', token)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to get token:', error)
      }
    }

    if (this.decodedMeta) {
      await this.fetchHistory()
      // Guard #2 — sukses tapi tidak ada riwayat → redirect ke form
      if (this.status === 'SUCCESS' && this.items.length === 0) {
        this.redirectToForm()
      }
    }
  },
  beforeDestroy() {
    this.RESET_STATE()
  },
  methods: {
    ...mapActions('imahAingHistory', ['fetchHistory', 'cancelSubmissions']),
    ...mapMutations('imahAingHistory', ['TOGGLE_SELECT_ID', 'SET_PAGINATION', 'RESET_STATE', 'SET_META_PAYLOAD']),

    async loadMore() {
      this.SET_PAGINATION({ page: this.pagination.page + 1 })
      await this.fetchHistory()
    },

    toggleSelect(id) {
      this.TOGGLE_SELECT_ID(id)
    },

    openPreview(item) {
      // Preview memanggil API detail
      if (this.isMock) return
      this.previewItem = item
      this.previewOpen = true
    },

    confirmCancel() {
      this.showCancelDialog = true
    },

    redirectToForm() {
      this.$router.replace({
        path: '/imah-aing/form',
        query: this.$route.query,
      })
    },

    goToForm() {
      this.$router.push({
        path: '/imah-aing/form',
        query: this.$route.query,
      })
    },

    isSelfItem(item) {
      // Mode data contoh tidak punya identitas: semua data dianggap milik sendiri
      return this.isMock || isImahAingSelfItem(item, this.metaPayload)
    },

    canEdit(item) {
      const EDITABLE_STATUSES = ['unverified', 'rejected_appeal']
      const statusId = getImahAingStatusKey(item)
      return !this.isMock && this.isSelfItem(item) && EDITABLE_STATUSES.includes(statusId)
    },

    canSanggah(item) {
      return (
        !this.isMock &&
        this.isSelfItem(item) &&
        isImahAingOwnerItem(item, this.metaPayload) &&
        canSanggahStatus(getImahAingStatusKey(item)) &&
        canAppealItem(item)
      )
    },

    // Endpoint realisasi mengenali `complaint_id`, bukan `item.id` (baris verifikasi)
    canUpdateProgress(item) {
      return (
        !!item.complaint_id &&
        this.isSelfItem(item) &&
        (this.isMock || isImahAingOwnerItem(item, this.metaPayload)) &&
        canUpdateProgressStatus(getImahAingStatusKey(item))
      )
    },

    updateProgress(item) {
      this.$router.push({
        path: '/imah-aing/progress',
        query: {
          ...this.$route.query,
          id: item.complaint_id,
        },
      })
    },

    sanggahUsulan(item) {
      this.$router.push({
        path: '/imah-aing/sanggah',
        query: {
          ...this.$route.query,
          id: item.id,
        },
      })
    },

    editUsulan(item) {
      this.$router.push({
        path: '/imah-aing/form',
        query: {
          ...this.$route.query,
          edit: item.id,
        },
      })
    },

    // `text` dari ListItem: copy sanggah untuk usulan Ditolak, kosong → teks batasan Edit
    showEditInfo(text) {
      this.infoSnackbarText = text || EDIT_INFO_TEXT
      this.showInfoSnackbar = true
      clearTimeout(this.infoSnackbarTimer)
      this.infoSnackbarTimer = setTimeout(() => { this.showInfoSnackbar = false }, text ? 6000 : 4000)
    },

    async handleCancel() {
      try {
        await this.cancelSubmissions()
        this.showCancelDialog = false
      } catch (error) {
        // Error is handled in store status
      }
    }
  }
}
</script>
