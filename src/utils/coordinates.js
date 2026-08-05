export function getRenderCoordinates(event, surface, getRenderSize) {
  const rect = surface.getBoundingClientRect()
  const customSize = typeof getRenderSize === 'function' ? getRenderSize(surface) : null
  const datasetWidth = Number(surface?.dataset?.renderWidth)
  const datasetHeight = Number(surface?.dataset?.renderHeight)
  const customWidth = Number(customSize?.width)
  const customHeight = Number(customSize?.height)
  const width = Number.isFinite(customWidth) && customWidth > 0
    ? customWidth
    : Number.isFinite(datasetWidth) && datasetWidth > 0
      ? datasetWidth
      : Number(surface.width) || rect.width
  const height = Number.isFinite(customHeight) && customHeight > 0
    ? customHeight
    : Number.isFinite(datasetHeight) && datasetHeight > 0
      ? datasetHeight
      : Number(surface.height) || rect.height
  const pointer = event.touches?.[0] || event.changedTouches?.[0] || event

  return {
    x: (pointer.clientX - rect.left) * (width / rect.width),
    y: (pointer.clientY - rect.top) * (height / rect.height),
  }
}
