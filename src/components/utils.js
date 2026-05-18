export function getTextureSrc(texture) {
  if (!texture) return null
  if (texture.image) {
    if (typeof texture.image === 'string') return texture.image
    if (texture.image.src) return texture.image.src
    if (texture.image.toDataURL) return texture.image.toDataURL()
    if (window.createImageBitmap && texture.image instanceof ImageBitmap) {
      const canvas = document.createElement('canvas')
      canvas.width = texture.image.width
      canvas.height = texture.image.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(texture.image, 0, 0)
      return canvas.toDataURL()
    }
  }
  return null
} 