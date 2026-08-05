import { StaveConnector } from 'vexflow'
import {
  setRenderContextFillStyle,
  setRenderContextLineCap,
  setRenderContextLineJoin,
  setRenderContextLineWidth,
  setRenderContextStrokeStyle,
} from './renderContext.js'

export const CONNECTOR_VARIANTS = Object.freeze({
  NATIVE: 'native',
  CUSTOM_BRACE_V1: 'custom-brace-v1',
  CUSTOM_BRACKET_V1: 'custom-bracket-v1',
  CUSTOM_BRACKET_PLAIN_V1: 'custom-bracket-plain-v1',
  CUSTOM_SINGLE_V1: 'custom-single-v1',
  CUSTOM_DOUBLE_V1: 'custom-double-v1',
})

const CONNECTOR_TYPE_MAP = Object.freeze({
  BRACKET: StaveConnector.type.BRACKET,
  BRACE: StaveConnector.type.BRACE,
  SINGLE: StaveConnector.type.SINGLE_LEFT,
  SINGLE_RIGHT: StaveConnector.type.SINGLE_RIGHT,
  DOUBLE: StaveConnector.type.DOUBLE,
  BOLD_DOUBLE_LEFT: StaveConnector.type.BOLD_DOUBLE_LEFT,
  BOLD_DOUBLE_RIGHT: StaveConnector.type.BOLD_DOUBLE_RIGHT,
  THIN_DOUBLE: StaveConnector.type.THIN_DOUBLE,
  NONE: StaveConnector.type.NONE,
})

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

export const normalizeConnectorVariant = (value) =>
  typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : CONNECTOR_VARIANTS.NATIVE

export const normalizeConnectorOptions = (value) =>
  isPlainObject(value) ? { ...value } : {}

export const getDefaultConnectorVariantForType = (connectorType) => {
  if (connectorType === 'BRACKET') return CONNECTOR_VARIANTS.CUSTOM_BRACKET_V1
  if (connectorType === 'SINGLE') return CONNECTOR_VARIANTS.CUSTOM_SINGLE_V1
  if (connectorType === 'DOUBLE') return CONNECTOR_VARIANTS.CUSTOM_DOUBLE_V1
  return CONNECTOR_VARIANTS.NATIVE
}

export const getDefaultConnectorOptionsForVariant = (connectorVariant) => {
  switch (normalizeConnectorVariant(connectorVariant)) {
    case CONNECTOR_VARIANTS.CUSTOM_BRACE_V1:
      return {
        width: 6,
        lineWidth: 1.4,
        flare: 0.82,
        waist: 0.12,
        inset: 2,
        fill: true,
        stroke: true,
        xShift: 0,
      }
    case CONNECTOR_VARIANTS.CUSTOM_BRACKET_V1:
      return {
        lineWidth: 4,
        inset: 0,
        hookWidth: 8,
        hookDepth: 6,
        hookVerticalOffset: 2,
        hookStemLength: 10,
        xShift: 0,
      }
    case CONNECTOR_VARIANTS.CUSTOM_BRACKET_PLAIN_V1:
      return { lineWidth: 4, inset: 0, xShift: 0 }
    case CONNECTOR_VARIANTS.CUSTOM_SINGLE_V1:
      return { lineWidth: 2.35, staffOffset: 6, xShift: 0 }
    case CONNECTOR_VARIANTS.CUSTOM_DOUBLE_V1:
      return { lineWidth: 2.35, lineGap: 2.35, staffOffset: 6, xShift: 0 }
    default:
      return {}
  }
}

const getNumericOption = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const getCustomBracketBaseX = (topStave, xShift = 0, optionXShift = 0, inset = 0) => {
  const spacing = typeof topStave?.getSpacingBetweenLines === 'function'
    ? topStave.getSpacingBetweenLines()
    : 10

  return topStave.getX() - (spacing * 0.5) - 1 - inset + xShift + optionXShift
}


export class NativeConnectorRenderer {
  static supports() {
    return true
  }

  constructor({
    topStave,
    bottomStave,
    connectorType,
    xShift = 0,
    options = {},
  }) {
    this.topStave = topStave
    this.bottomStave = bottomStave
    this.connectorType = connectorType
    this.xShift = Number.isFinite(Number(xShift)) ? Number(xShift) : 0
    this.options = normalizeConnectorOptions(options)
    this.connector = null
  }

  setContext(context) {
    this.connector = new StaveConnector(this.topStave, this.bottomStave)
    this.connector.setType(
      CONNECTOR_TYPE_MAP[this.connectorType] ?? StaveConnector.type.BRACKET
    )

    const optionXShift = Number.isFinite(Number(this.options.xShift))
      ? Number(this.options.xShift)
      : 0

    this.connector.xShift = this.xShift + optionXShift

    if (typeof this.options.text === 'string' && this.options.text.trim() !== '') {
      this.connector.setText(this.options.text, {
        shiftX: Number.isFinite(Number(this.options.textShiftX)) ? Number(this.options.textShiftX) : 0,
        shiftY: Number.isFinite(Number(this.options.textShiftY)) ? Number(this.options.textShiftY) : 0,
      })
    }

    if (typeof this.options.color === 'string' && this.options.color.trim() !== '') {
      this.connector.setStyle({
        fillStyle: this.options.color,
        strokeStyle: this.options.color,
      })
    }

    this.connector.setContext(context)
    return this
  }

  draw() {
    if (!this.connector) return

    if (typeof this.connector.drawWithStyle === 'function') {
      this.connector.drawWithStyle()
      return
    }

    this.connector.draw()
  }
}

export class CustomBraceV1Renderer {
  static supports(connectorType) {
    return connectorType === 'BRACE'
  }

  constructor({
    topStave,
    bottomStave,
    xShift = 0,
    options = {},
  }) {
    this.topStave = topStave
    this.bottomStave = bottomStave
    this.xShift = Number.isFinite(Number(xShift)) ? Number(xShift) : 0
    this.options = {
      width: 6,
      lineWidth: 1.4,
      flare: 0.82,
      waist: 0.12,
      inset: 2,
      fill: true,
      stroke: true,
      ...normalizeConnectorOptions(options),
    }
    this.context = null
  }

  setContext(context) {
    this.context = context
    return this
  }

  draw() {
    if (!this.context) return

    const ctx = this.context
    const topY = this.topStave.getYForLine(0)
    const bottomY = this.bottomStave.getBottomLineBottomY()
    const height = bottomY - topY
    const width = Number.isFinite(Number(this.options.width)) ? Number(this.options.width) : 6
    const flare = Number.isFinite(Number(this.options.flare)) ? Number(this.options.flare) : 0.82
    const waist = Number.isFinite(Number(this.options.waist)) ? Number(this.options.waist) : 0.12
    const inset = Number.isFinite(Number(this.options.inset)) ? Number(this.options.inset) : 2
    const optionXShift = Number.isFinite(Number(this.options.xShift)) ? Number(this.options.xShift) : 0
    const lineWidth = Number.isFinite(Number(this.options.lineWidth)) ? Number(this.options.lineWidth) : 1.4

    const x1 = this.topStave.getX() - inset + this.xShift + optionXShift
    const y1 = topY
    const x3 = x1
    const y3 = bottomY
    const x2 = x1 - width
    const y2 = y1 + height / 2
    const cpx1 = x2 - flare * width
    const cpy1 = y1 + 0.2 * height
    const cpx2 = x1 + 0.9 * width
    const cpy2 = y2 - waist * height
    const cpx3 = cpx2
    const cpy3 = y2 + waist * height
    const cpx4 = cpx1
    const cpy4 = y3 - 0.2 * height
    const cpx5 = x2 - width * 0.7
    const cpy5 = cpy4
    const cpx6 = x1 + 0.3 * width
    const cpy6 = y2 + waist * height
    const cpx7 = cpx6
    const cpy7 = y2 - waist * height
    const cpx8 = cpx5
    const cpy8 = cpy1

    ctx.save()
    setRenderContextStrokeStyle(ctx, '#000000')
    setRenderContextFillStyle(ctx, '#000000')
    setRenderContextLineWidth(ctx, lineWidth)
    setRenderContextLineCap(ctx, 'round')
    setRenderContextLineJoin(ctx, 'round')
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.bezierCurveTo(cpx1, cpy1, cpx2, cpy2, x2, y2)
    ctx.bezierCurveTo(cpx3, cpy3, cpx4, cpy4, x3, y3)
    ctx.bezierCurveTo(cpx5, cpy5, cpx6, cpy6, x2, y2)
    ctx.bezierCurveTo(cpx7, cpy7, cpx8, cpy8, x1, y1)

    if (this.options.fill !== false) ctx.fill()
    if (this.options.stroke !== false) ctx.stroke()
    ctx.restore()
  }
}

class CustomBracketRendererBase {
  static supports(connectorType) {
    return connectorType === 'BRACKET'
  }

  constructor({
    topStave,
    bottomStave,
    xShift = 0,
    options = {},
  }) {
    this.topStave = topStave
    this.bottomStave = bottomStave
    this.xShift = Number.isFinite(Number(xShift)) ? Number(xShift) : 0
    this.options = normalizeConnectorOptions(options)
    this.context = null
  }

  setContext(context) {
    this.context = context
    return this
  }

  getBracketGeometry() {
    const optionXShift = getNumericOption(this.options.xShift, 0)
    const inset = getNumericOption(this.options.inset, 0)

    return {
      x: getCustomBracketBaseX(this.topStave, this.xShift, optionXShift, inset),
      topY: this.topStave.getYForLine(0),
      bottomY: this.bottomStave.getBottomLineBottomY(),
      lineWidth: Math.max(0.5, getNumericOption(this.options.lineWidth, 4)),
      color: typeof this.options.color === 'string' && this.options.color.trim() !== ''
        ? this.options.color
        : '#000000',
    }
  }

  setupContext(ctx, lineWidth, color) {
    ctx.save()
    setRenderContextStrokeStyle(ctx, color)
    setRenderContextLineWidth(ctx, lineWidth)
    setRenderContextLineCap(ctx, 'round')
    setRenderContextLineJoin(ctx, 'round')
  }

  teardownContext(ctx) {
    ctx.restore()
  }
}

class CustomVerticalLineRendererBase {
  constructor({
    topStave,
    bottomStave,
    xShift = 0,
    options = {},
  }) {
    this.topStave = topStave
    this.bottomStave = bottomStave
    this.xShift = Number.isFinite(Number(xShift)) ? Number(xShift) : 0
    this.options = normalizeConnectorOptions(options)
    this.context = null
  }

  setContext(context) {
    this.context = context
    return this
  }

  getLineGeometry() {
    const optionXShift = getNumericOption(this.options.xShift, 0)
    const staffOffset = getNumericOption(this.options.staffOffset, 6)
    const lineWidth = Math.max(0.5, getNumericOption(this.options.lineWidth, 2.35))

    return {
      x: this.topStave.getX() - staffOffset + this.xShift + optionXShift,
      topY: this.topStave.getYForLine(0),
      bottomY: this.bottomStave.getBottomLineBottomY(),
      lineWidth,
      color: typeof this.options.color === 'string' && this.options.color.trim() !== ''
        ? this.options.color
        : '#000000',
    }
  }

  setupContext(ctx, lineWidth, color) {
    ctx.save()
    setRenderContextStrokeStyle(ctx, color)
    setRenderContextLineWidth(ctx, lineWidth)
    setRenderContextLineCap(ctx, 'butt')
    setRenderContextLineJoin(ctx, 'miter')
  }

  teardownContext(ctx) {
    ctx.restore()
  }
}

export class CustomSingleV1Renderer extends CustomVerticalLineRendererBase {
  static supports(connectorType) {
    return connectorType === 'SINGLE'
  }

  draw() {
    if (!this.context) return

    const ctx = this.context
    const { x, topY, bottomY, lineWidth, color } = this.getLineGeometry()

    this.setupContext(ctx, lineWidth, color)
    ctx.beginPath()
    ctx.moveTo(x, topY)
    ctx.lineTo(x, bottomY)
    ctx.stroke()
    this.teardownContext(ctx)
  }
}

export class CustomDoubleV1Renderer extends CustomVerticalLineRendererBase {
  static supports(connectorType) {
    return connectorType === 'DOUBLE'
  }

  draw() {
    if (!this.context) return

    const ctx = this.context
    const {
      x,
      topY,
      bottomY,
      lineWidth,
      color,
    } = this.getLineGeometry()
    const lineGap = Math.max(0, getNumericOption(this.options.lineGap, 2.35))
    const centerDistance = lineWidth + lineGap
    const leftX = x - centerDistance / 2
    const rightX = x + centerDistance / 2

    this.setupContext(ctx, lineWidth, color)
    ctx.beginPath()
    ctx.moveTo(leftX, topY)
    ctx.lineTo(leftX, bottomY)
    ctx.moveTo(rightX, topY)
    ctx.lineTo(rightX, bottomY)
    ctx.stroke()
    this.teardownContext(ctx)
  }
}

export class CustomBracketV1Renderer extends CustomBracketRendererBase {
  draw() {
    if (!this.context) return

    const ctx = this.context
    const {
      x,
      topY,
      bottomY,
      lineWidth,
      color,
    } = this.getBracketGeometry()
    const hookWidth = Math.max(0, getNumericOption(this.options.hookWidth, 8))
    const hookDepth = Math.max(0, getNumericOption(this.options.hookDepth, 6))
    const hookVerticalOffset = Math.max(0, getNumericOption(this.options.hookVerticalOffset, 2))
    const hookStemLength = Math.max(
      0,
      getNumericOption(
        this.options.hookStemLength,
        typeof this.topStave?.getSpacingBetweenLines === 'function'
          ? this.topStave.getSpacingBetweenLines()
          : 10
      )
    )
    const topHookY = topY - hookVerticalOffset
    const bottomHookY = bottomY + hookVerticalOffset

    this.setupContext(ctx, lineWidth, color)

    ctx.beginPath()
    ctx.moveTo(x, topY)
    ctx.lineTo(x, bottomY)
    ctx.stroke()

    if (hookWidth > 0 && hookDepth > 0) {
      if (hookStemLength > 0) {
        ctx.beginPath()
        ctx.moveTo(x, topHookY)
        ctx.lineTo(x, topHookY + hookStemLength)
        ctx.stroke()
      }

      ctx.beginPath()
      ctx.moveTo(x, topHookY)
      ctx.quadraticCurveTo(x + hookWidth * 0.35, topHookY, x + hookWidth, topHookY - hookDepth)
      ctx.stroke()

      if (hookStemLength > 0) {
        ctx.beginPath()
        ctx.moveTo(x, bottomHookY - hookStemLength)
        ctx.lineTo(x, bottomHookY)
        ctx.stroke()
      }

      ctx.beginPath()
      ctx.moveTo(x, bottomHookY)
      ctx.quadraticCurveTo(x + hookWidth * 0.35, bottomHookY, x + hookWidth, bottomHookY + hookDepth)
      ctx.stroke()
    }

    this.teardownContext(ctx)
  }
}

export class CustomBracketPlainV1Renderer extends CustomBracketRendererBase {
  draw() {
    if (!this.context) return

    const ctx = this.context
    const {
      x,
      topY,
      bottomY,
      lineWidth,
      color,
    } = this.getBracketGeometry()

    this.setupContext(ctx, lineWidth, color)
    ctx.beginPath()
    ctx.moveTo(x, topY)
    ctx.lineTo(x, bottomY)
    ctx.stroke()
    this.teardownContext(ctx)
  }
}

const connectorRendererRegistry = new Map([
  [CONNECTOR_VARIANTS.NATIVE, NativeConnectorRenderer],
  [CONNECTOR_VARIANTS.CUSTOM_BRACE_V1, CustomBraceV1Renderer],
  [CONNECTOR_VARIANTS.CUSTOM_BRACKET_V1, CustomBracketV1Renderer],
  [CONNECTOR_VARIANTS.CUSTOM_BRACKET_PLAIN_V1, CustomBracketPlainV1Renderer],
  [CONNECTOR_VARIANTS.CUSTOM_SINGLE_V1, CustomSingleV1Renderer],
  [CONNECTOR_VARIANTS.CUSTOM_DOUBLE_V1, CustomDoubleV1Renderer],
])

export const registerConnectorRenderer = (
  variant,
  RendererClass,
  { overwrite = false } = {}
) => {
  const normalizedVariant = normalizeConnectorVariant(variant)

  if (typeof RendererClass !== 'function') {
    throw new TypeError('Connector renderer must be a constructor.')
  }

  if (!overwrite && connectorRendererRegistry.has(normalizedVariant)) {
    throw new Error(`Connector renderer "${normalizedVariant}" is already registered.`)
  }

  connectorRendererRegistry.set(normalizedVariant, RendererClass)
  return normalizedVariant
}

export const getConnectorRendererClass = (variant) =>
  connectorRendererRegistry.get(normalizeConnectorVariant(variant)) || NativeConnectorRenderer

export const getRegisteredConnectorVariants = () =>
  Array.from(connectorRendererRegistry.keys())

export const createConnectorRenderer = ({
  connectorType,
  connectorVariant,
  connectorOptions,
  topStave,
  bottomStave,
  xShift = 0,
}) => {
  const RendererClass = getConnectorRendererClass(connectorVariant)

  if (!RendererClass.supports(connectorType)) {
    return new NativeConnectorRenderer({
      topStave,
      bottomStave,
      connectorType,
      xShift,
      options: connectorOptions,
    })
  }

  return new RendererClass({
    topStave,
    bottomStave,
    connectorType,
    xShift,
    options: connectorOptions,
  })
}
