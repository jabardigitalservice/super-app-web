const HEIC_EXT = /\.(heic|heif)$/i
const HEIC_MIME = [
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
]

/**
 * Cheap synchronous check — no library load.
 * Gate for the dynamic `import('heic-to')` so non-HEIC uploads never pull the wasm chunk.
 */
export function isLikelyHeic(file) {
  if (!file) return false
  const type = (file.type || '').toLowerCase()
  if (HEIC_MIME.includes(type)) return true
  // iOS frequently reports an empty MIME type for HEIC picked via the Files app.
  if (!type && HEIC_EXT.test(file.name || '')) return true
  return HEIC_EXT.test(file.name || '')
}

const HEIC_BRANDS = [
  'heic',
  'heix',
  'hevc',
  'hevx',
  'heim',
  'heis',
  'mif1',
  'msf1',
]

/**
 * Cek isi file (magic bytes "ftyp" + brand HEIF). Beberapa galeri Android
 * (mis. Samsung) memberi foto HEIF nama/tipe JPEG, jadi cek nama saja tidak cukup.
 */
export async function sniffHeic(file) {
  if (!file || typeof file.slice !== 'function') return false
  try {
    const bytes = new Uint8Array(await file.slice(0, 32).arrayBuffer())
    const text = String.fromCharCode(...bytes)
    if (text.slice(4, 8) !== 'ftyp') return false
    return HEIC_BRANDS.some((brand) => text.slice(8).includes(brand))
  } catch (error) {
    return false
  }
}

/**
 * Convert a HEIC/HEIF file to a JPEG `File`. Non-HEIC input is returned untouched
 * without loading the converter. Throws if the conversion itself fails — the
 * caller owns the user-facing error handling.
 *
 * @param {File} file
 * @param {{ quality?: number }} [opts]
 * @returns {Promise<File>}
 */
export async function convertHeicToJpg(file, { quality = 0.85 } = {}) {
  const sniffed = await sniffHeic(file)
  if (!sniffed && !isLikelyHeic(file)) return file

  const { heicTo, isHeic } = await import('heic-to')

  const reallyHeic = sniffed || (await isHeic(file).catch(() => true))
  if (!reallyHeic) return file

  const blob = await heicTo({ blob: file, type: 'image/jpeg', quality })
  const newName = `${(file.name || 'photo').replace(/\.[^.]+$/, '')}.jpg`
  return new File([blob], newName, {
    type: 'image/jpeg',
    lastModified: Date.now(),
  })
}
