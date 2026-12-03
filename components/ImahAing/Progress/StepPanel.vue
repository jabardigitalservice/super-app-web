<template>
  <div class="flex flex-col gap-2">
    <h2 class="text-sm font-medium text-black font-roboto dark:text-dark-emphasis-high">
      {{ title }} <span v-if="!showSaved" class="text-red-500">*</span>
    </h2>
    <p v-if="!showSaved" class="font-lato text-[12px] leading-[18px] text-gray-600 dark:text-dark-emphasis-high">
      Ukuran maksimal file 5 MB{{ isSingle ? '' : ' per foto' }}. Format yang didukung adalah {{ rule.formatLabel }}.
    </p>
    <p v-if="statusText" class="font-lato text-[13px] text-gray-600 dark:text-dark-text-medium">
      {{ statusText }}
    </p>

    <!-- Tersimpan: hanya preview. `p-0.5` memberi ruang ring fokus di dalam area geser -->
    <ul
      v-if="showSaved"
      class="flex gap-2 overflow-x-auto p-0.5 pb-2"
      :aria-label="`${title} tersimpan`"
    >
      <li v-for="(file, index) in saved" :key="fileKey(file)" class="flex-shrink-0 max-w-full">
        <!-- URL dari server tidak valid: nama saja -->
        <span v-if="!file.url" class="block text-sm text-gray-900 break-all dark:text-dark-emphasis-high">
          {{ file.name }} (pratinjau tidak tersedia)
        </span>
        <a
          v-else-if="isPdf(file)"
          :href="file.url"
          target="_blank"
          rel="noopener"
          class="flex items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm text-gray-900 underline dark:border-dark-emphasis-medium dark:text-dark-emphasis-high"
        >
          <img src="/icon/file-pdf.svg" alt="" class="w-8 h-8 flex-shrink-0" />
          <span class="break-all">{{ file.name }}</span>
        </a>
        <a
          v-else
          :href="file.url"
          target="_blank"
          rel="noopener"
          :aria-label="`Buka gambar ${isSingle ? 'bukti transfer' : `${title} ${index + 1}`}: ${file.name} di tab baru`"
          class="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        >
          <img
            :src="file.url"
            alt=""
            class="w-24 h-24 object-cover rounded-lg border border-gray-200 dark:border-dark-emphasis-medium"
          />
        </a>
      </li>
    </ul>

    <div v-if="showSaved" class="flex md:justify-end">
      <Button
        ref="replace"
        class="w-full md:w-fit !justify-center"
        variant="secondary"
        type="button"
        :aria-label="`Ganti berkas ${title}`"
        @click="startEdit"
      >
        Ganti Berkas
      </Button>
    </div>

    <template v-else>
      <!-- Input BaseDropzone `hidden`, tidak bisa dicapai keyboard: pembungkus ini yang menerima fokus -->
      <div
        ref="picker"
        role="button"
        tabindex="0"
        :aria-label="isSingle ? 'Pilih file Bukti Transfer' : `Pilih ${title}`"
        :aria-disabled="String(busy)"
        class="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        @click="onPickerClick"
        @keydown.enter.prevent="openPicker"
        @keydown.space.prevent="openPicker"
      >
        <BaseDropzone
          :accept="rule.accept"
          :multiple="!isSingle"
          :disabled="busy"
          :is-error="errors.length > 0"
          @change="onPick"
        />
      </div>

      <p v-if="busy" role="status" class="font-lato text-[13px] text-gray-600 dark:text-dark-text-medium">
        Memproses file...
      </p>
      <ul v-if="errors.length" role="alert" class="font-lato text-[13px] text-red-700 break-words dark:text-red-400">
        <li v-for="(error, index) in errors" :key="index">{{ error }}</li>
      </ul>

      <p
        v-if="!isSingle"
        class="font-lato text-[13px]"
        :class="draft.length >= rule.min ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'"
      >
        {{ draft.length }}/{{ rule.min }} foto minimal{{ draft.length >= rule.min ? ' - sudah cukup' : '' }}
      </p>

      <ul v-if="draft.length" class="space-y-4">
        <li
          v-for="(entry, index) in draft"
          :key="fileKey(entry)"
          data-draft
          class="flex flex-col gap-1 text-black dark:text-dark-emphasis-high"
        >
          <BaseDropzoneUploadProgress
            :file="entry.file"
            :image-url="previewUrl(entry)"
            :image-size="entry.size"
            :status="entry.status"
            :progress="50"
            @delete="remove(index)"
            @retry="upload(entry)"
          />
          <p v-if="entry.error" role="alert" class="font-lato text-[13px] text-red-700 break-words dark:text-red-400">
            {{ entry.name }}: {{ entry.error }}
          </p>
        </li>
      </ul>

      <p v-if="!mock" class="font-lato text-[13px] text-gray-600 dark:text-dark-text-medium">
        Penyimpanan ke server belum tersedia, berkas yang dipilih belum tersimpan.
      </p>

      <div class="mt-2 grid grid-cols-1 gap-2 md:flex md:justify-end">
        <Button
          v-if="isSaved"
          class="w-full md:w-fit !justify-center"
          variant="secondary"
          type="button"
          :disabled="busy"
          @click="cancelEdit"
        >
          Batal Ganti
        </Button>
        <Button
          class="w-full md:w-fit !justify-center"
          variant="primary"
          type="button"
          :disabled="!canSave"
          :style="[!canSave && { backgroundColor: '#E0E0E0', color: '#FFFFFF' }]"
          @click="$emit('request-save', [...draft])"
        >
          Simpan
        </Button>
      </div>
    </template>
  </div>
</template>

<script>
import { convertHeicToJpg } from '~/utils/heic'
import { mapUploadError } from '~/utils/upload'
import {
  IMAH_AING_PROGRESS_STEPS,
  isProgressStepFilled,
  canSaveProgressStep,
  getProgressFileError
} from '~/constant/imah-aing-status'

export default {
  name: 'ImahAingProgressStepPanel',
  props: {
    step: {
      type: Number,
      required: true
    },
    /** Data tersimpan semua langkah: `{ name, type, size, url }` per berkas */
    allSaved: {
      type: Array,
      required: true
    },
    /** Mode data contoh: unggahan tiruan dan Simpan ke memori */
    mock: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      /** `{ name, type, size, url, file, status, error, attempt }` */
      draft: [],
      editing: false,
      errors: [],
      busy: false
    }
  },
  computed: {
    rule() {
      return IMAH_AING_PROGRESS_STEPS[this.step]
    },
    isSingle() {
      return this.rule.max === 1
    },
    title() {
      return this.isSingle ? this.rule.label : `Foto ${this.rule.label}`
    },
    saved() {
      return this.allSaved[this.step]
    },
    isSaved() {
      return isProgressStepFilled(this.saved, this.step)
    },
    showSaved() {
      return this.isSaved && !this.editing
    },
    // shortcut: data asli belum bisa disimpan sampai PUT realisasi tersambung (#256 T7)
    canSave() {
      return this.mock && !this.busy && canSaveProgressStep(this.allSaved, this.step, this.draft)
    },
    statusText() {
      if (this.showSaved) return 'Tersimpan'
      if (this.editing) return 'Mengganti berkas tersimpan'
      if (this.draft.length) return 'File dipilih, belum disimpan'
      return this.isSingle ? 'Belum ada bukti transfer' : ''
    }
  },
  watch: {
    // Tersimpan (baru atau ganti) → kembali ke tampilan tersimpan
    saved() {
      this.editing = false
      this.draft = []
      this.errors = []
    }
  },
  created() {
    // Non-reaktif: object URL dan key per file
    this.urls = new Map()
    this.keys = new WeakMap()
    this.lastKey = 0
  },
  mounted() {
    this.$nextTick(this.labelEntryButtons)
  },
  updated() {
    this.$nextTick(this.labelEntryButtons)
  },
  beforeDestroy() {
    this.urls.forEach((url) => URL.revokeObjectURL(url))
  },
  methods: {
    startEdit() {
      // `File` kosong hanya untuk memenuhi prop BaseDropzoneUploadProgress
      this.draft = this.saved.map((saved) => ({
        ...saved,
        file: new File([], saved.name, { type: saved.type }),
        status: 'SUCCESS',
        error: '',
        attempt: 0,
        stored: true
      }))
      this.editing = true
      this.$nextTick(() => this.$refs.picker.focus())
    },
    cancelEdit() {
      this.editing = false
      this.draft = []
      this.errors = []
      this.$nextTick(() => this.$refs.replace.$el.focus())
    },
    async upload(entry) {
      entry.status = 'UPLOADING'
      entry.error = ''
      entry.attempt += 1
      try {
        entry.url = await this.$store.dispatch('imahAingProgress/uploadFile', {
          file: entry.file,
          mock: this.mock,
          attempt: entry.attempt
        })
        entry.status = 'SUCCESS'
      } catch (error) {
        entry.status = 'ERROR'
        entry.error = mapUploadError(error)
      }
    },
    openPicker() {
      this.$refs.picker.querySelector('input').click()
    },
    // Screen reader / switch access mengirim `click` ke pembungkus. Klik label dan `input.click()`
    // di atas ikut bubbling ke sini: dilewati supaya dialog tidak dobel. Saat busy input `disabled`.
    onPickerClick(event) {
      if (!event.target.closest('label, input')) this.openPicker()
    },
    // BaseDropzone mengirim `File` (single) atau `FileList` (multiple)
    async onPick(selection) {
      const picked = selection instanceof File ? [selection] : Array.from(selection || [])
      // Base tidak mereset input: tanpa ini file yang sama tidak bisa dipilih lagi setelah dihapus
      this.$refs.picker.querySelector('input').value = ''
      if (this.busy || !picked.length) return

      this.busy = true
      this.errors = []
      const accepted = []
      for (const original of picked) {
        let file
        try {
          file = await convertHeicToJpg(original)
        } catch (error) {
          this.errors.push(`${original.name}: gagal mengonversi foto HEIC. Coba foto lain atau simpan sebagai JPG dulu.`)
          continue
        }
        // Cek setelah konversi: hasil konversi HEIC bisa melebihi batas
        const message = getProgressFileError(file, this.step)
        if (message) this.errors.push(message)
        else accepted.push(file)
      }
      if (accepted.length) {
        const entries = (this.isSingle ? accepted.slice(0, 1) : accepted).map((file) => ({
          name: file.name,
          type: file.type,
          size: file.size,
          url: '',
          file,
          status: 'UPLOADING',
          error: '',
          attempt: 0,
          stored: false
        }))
        this.draft = this.isSingle ? entries : [...this.draft, ...entries]
        entries.forEach(this.upload)
      }
      this.busy = false
    },
    remove(index) {
      if (this.busy) return
      this.draft.splice(index, 1)
      this.errors = []
      this.$refs.picker.focus()
    },
    // Tombol hapus dan coba lagi di Base hanya berisi ikon tanpa nama aksesibel
    labelEntryButtons() {
      this.$el.querySelectorAll?.('[data-draft]').forEach((row, i) => {
        const name = this.draft[i]?.name
        row.querySelector('[data-cy$="__button-delete"]')?.setAttribute('aria-label', `Hapus ${name}`)
        row.querySelector('[data-cy$="__button-retry"]')?.setAttribute('aria-label', `Coba unggah lagi ${name}`)
      })
    },
    fileKey(file) {
      if (!this.keys.has(file)) this.keys.set(file, ++this.lastKey)
      return this.keys.get(file)
    },
    previewUrl(entry) {
      // Base jatuh ke gambar default yang tidak ada di repo untuk PDF
      if (this.isPdf(entry)) return '/icon/file-pdf.svg'
      if (entry.stored) return entry.url || '/icon/file-image.svg'
      if (!this.urls.has(entry.file)) this.urls.set(entry.file, URL.createObjectURL(entry.file))
      return this.urls.get(entry.file)
    },
    isPdf(file) {
      return file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '')
    }
  }
}
</script>
