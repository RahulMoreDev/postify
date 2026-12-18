const MAX_IMAGE_DIMENSION = 1920
const IMAGE_QUALITY = 0.82

export async function prepareImageForUpload(file, cropRatio) {
  if (!file) return null

  const image = await createImageBitmap(file)
  try {
    if (
      cropRatio === 'original'
      && file.size <= 1024 * 1024
      && Math.max(image.width, image.height) <= MAX_IMAGE_DIMENSION
    ) {
      return file
    }

    let sourceX = 0
    let sourceY = 0
    let sourceWidth = image.width
    let sourceHeight = image.height

    if (cropRatio !== 'original') {
      const targetRatio = Number(cropRatio)
      if (!Number.isFinite(targetRatio) || targetRatio <= 0) {
        throw new Error('Choose a valid image crop.')
      }

      if (sourceWidth / sourceHeight > targetRatio) {
        sourceWidth = sourceHeight * targetRatio
        sourceX = (image.width - sourceWidth) / 2
      } else {
        sourceHeight = sourceWidth / targetRatio
        sourceY = (image.height - sourceHeight) / 2
      }
    }

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(sourceWidth, sourceHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(sourceWidth * scale))
    canvas.height = Math.max(1, Math.round(sourceHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Your browser could not prepare this image.')

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    )

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result)
        else reject(new Error('Your browser could not prepare this image.'))
      }, 'image/webp', IMAGE_QUALITY)
    })

    if (cropRatio === 'original' && blob.size >= file.size) return file

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
    const extension = blob.type === 'image/webp' ? 'webp' : 'png'
    return new File([blob], `${baseName}.${extension}`, { type: blob.type })
  } finally {
    image.close()
  }
}
