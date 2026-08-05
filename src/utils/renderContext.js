const sharedFontParser = typeof document !== 'undefined' ? document.createElement('span') : null

const parseFontString = (font) => {
  if (sharedFontParser) {
    sharedFontParser.style.font = font

    return {
      family: sharedFontParser.style.fontFamily || 'serif',
      size: sharedFontParser.style.fontSize || '16px',
      weight: sharedFontParser.style.fontWeight || 'normal',
      style: sharedFontParser.style.fontStyle || 'normal',
    }
  }

  return { family: 'serif', size: '16px', weight: 'normal', style: 'normal' }
}

export const isCanvas2DContext = (ctx) =>
  Boolean(ctx && typeof ctx.fillText === 'function' && typeof ctx.strokeRect === 'function')

export const setRenderContextFillStyle = (ctx, color) => {
  if (typeof ctx?.setFillStyle === 'function') {
    ctx.setFillStyle(color)
  } else if (ctx && 'fillStyle' in ctx) {
    ctx.fillStyle = color
  } else if (ctx?.context2D) {
    ctx.context2D.fillStyle = color
  }
}

export const setRenderContextStrokeStyle = (ctx, color) => {
  if (typeof ctx?.setStrokeStyle === 'function') {
    ctx.setStrokeStyle(color)
  } else if (ctx && 'strokeStyle' in ctx) {
    ctx.strokeStyle = color
  } else if (ctx?.context2D) {
    ctx.context2D.strokeStyle = color
  }
}

export const setRenderContextLineWidth = (ctx, width) => {
  if (typeof ctx?.setLineWidth === 'function') {
    ctx.setLineWidth(width)
  } else if (ctx?.context2D) {
    ctx.context2D.lineWidth = width
  } else if (ctx && 'lineWidth' in ctx) {
    ctx.lineWidth = width
  }
}

export const setRenderContextLineCap = (ctx, cap) => {
  if (typeof ctx?.setLineCap === 'function') {
    ctx.setLineCap(cap)
  } else if (ctx?.context2D) {
    ctx.context2D.lineCap = cap
  } else if (ctx && 'lineCap' in ctx) {
    ctx.lineCap = cap
  }
}

export const setRenderContextLineJoin = (ctx, join) => {
  if (ctx?.attributes) {
    ctx.attributes['stroke-linejoin'] = join
  } else if (ctx?.context2D) {
    ctx.context2D.lineJoin = join
  } else if (ctx && 'lineJoin' in ctx) {
    ctx.lineJoin = join
  }
}

export const setRenderContextLineDash = (ctx, dash = []) => {
  if (typeof ctx?.setLineDash === 'function') {
    ctx.setLineDash(dash)
  }

  if (ctx?.attributes) {
    if (dash.length > 0) {
      ctx.attributes['stroke-dasharray'] = dash.join(' ')
    } else {
      delete ctx.attributes['stroke-dasharray']
    }
  } else if (typeof ctx?.setLineDash === 'undefined' && typeof ctx?.context2D?.setLineDash === 'function') {
    ctx.context2D.setLineDash(dash)
  }
}

export const setRenderContextFont = (ctx, font) => {
  if (isCanvas2DContext(ctx)) {
    ctx.font = font
  } else if (typeof ctx?.setFont === 'function') {
    const parsed = parseFontString(font)
    ctx.setFont(parsed.family, parsed.size, parsed.weight, parsed.style)
  }
}
