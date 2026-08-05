import { resolveTextStyles } from './textStyles.js'

export const MARGINALIA_FIELD_SPECS = Object.freeze({
  title: {
    label: 'Title',
    placeholder: 'Title',
    defaultAlign: 'left',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 28,
    fontWeight: '700',
    fontStyle: 'normal',
    gapAfter: 4,
  },
  subtitle: {
    label: 'Subtitle',
    placeholder: 'Subtitle',
    defaultAlign: 'left',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 16,
    fontWeight: 'normal',
    fontStyle: 'italic',
    gapAfter: 18,
  },
  lyricist: {
    label: 'Lyricist',
    placeholder: 'lyricist: name',
    defaultAlign: 'left',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 14,
    fontWeight: 'normal',
    fontStyle: 'normal',
    gapAfter: 0,
    prefix: 'lyricist',
  },
  composer: {
    label: 'Composer',
    placeholder: 'composer: name',
    defaultAlign: 'right',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 14,
    fontWeight: 'normal',
    fontStyle: 'normal',
    gapAfter: 8,
    prefix: 'composer',
  },
  arranger: {
    label: 'Arranger',
    placeholder: 'arranger: name',
    defaultAlign: 'right',
    defaultFontFamily: 'Georgia, serif',
    defaultFontSize: 14,
    fontWeight: 'normal',
    fontStyle: 'normal',
    gapAfter: 0,
    prefix: 'arranger',
  },
})

const createMarginaliaField = (fieldKey, content = '') => {
  const spec = MARGINALIA_FIELD_SPECS[fieldKey]
  const textStyles = resolveTextStyles({
    fontWeight: spec.fontWeight,
    fontStyle: spec.fontStyle,
  })

  return {
    content,
    x: 0,
    y: 0,
    fontFamily: spec.defaultFontFamily,
    fontSize: spec.defaultFontSize,
    textStyles: [...textStyles],
    align: spec.defaultAlign,
    prefixText: spec.prefix || '',
    prefixX: 0,
    prefixY: 0,
    prefixFontFamily: spec.defaultFontFamily,
    prefixFontSize: spec.defaultFontSize,
    prefixTextStyles: [...textStyles],
  }
}

export const createMarginaliaState = (input = {}) => Object.fromEntries(
  Object.keys(MARGINALIA_FIELD_SPECS).map((fieldKey) => [
    fieldKey,
    {
      ...createMarginaliaField(fieldKey),
      ...input[fieldKey],
    },
  ])
)

export const createMarginaliaData = (name, isTemplate = false) => createMarginaliaState({
  title: { content: isTemplate ? name : '' },
  subtitle: { content: isTemplate ? '2026' : '' },
  lyricist: { content: isTemplate ? 'unknown' : '' },
  composer: { content: isTemplate ? 'unknown' : '' },
  arranger: { content: isTemplate ? 'unknown' : '' },
})
