import { findInstrumentPresetByName, getDefaultClefForInstrument } from './instruments.js'

const STAFF_PRESET_OPTIONS = new Set(['4', '7', '10', '13', '16', '19', '22', '24'])

const DESK_LIST_PATTERN = /((?:I|II|III|IV|V|\d+)(?:,(?:I|II|III|IV|V|\d+))*)$/i
const NUMBERED_SUFFIX_PATTERN = new RegExp(`\\s+${DESK_LIST_PATTERN.source}`, 'i')
const KEYBOARD_HAND_SUFFIX_PATTERN = /\s+(RH|LH)$/i
const NUMBERED_HAND_SUFFIX_PATTERN = new RegExp(`\\s+${DESK_LIST_PATTERN.source}\\s+(RH|LH)$`, 'i')
const normalizeDeskListSpacing = (value = '') => value.replace(/\s*,\s*/g, ', ').trim()

const findPresetForStaffName = (fullName) => {
  const candidates = [
    fullName,
    fullName.replace(NUMBERED_HAND_SUFFIX_PATTERN, ''),
    fullName.replace(KEYBOARD_HAND_SUFFIX_PATTERN, ''),
    fullName.replace(NUMBERED_SUFFIX_PATTERN, ''),
  ]

  const normalizedCandidates = candidates
    .map((candidate) => candidate.trim())
    .filter((candidate, index, all) => candidate && all.indexOf(candidate) === index)

  const aliases = normalizedCandidates.flatMap((candidate) => {
    if (/^horns?\b/i.test(candidate)) return ['Horn in F']
    return []
  })

  return [...normalizedCandidates, ...aliases]
    .map((candidate) => findInstrumentPresetByName(candidate))
    .find(Boolean) || null
}

const createStaff = (fullName, index) => {
  const preset = findPresetForStaffName(fullName)
  const numberedDesk = normalizeDeskListSpacing(fullName.match(DESK_LIST_PATTERN)?.[0] || '')
  const keyboardHand = fullName.match(/\b(RH|LH)\b/i)?.[0]?.toUpperCase() || ''
  const abbreviationParts = [preset?.abbreviation || '']

  if (numberedDesk) abbreviationParts.push(numberedDesk)
  if (keyboardHand) abbreviationParts.push(keyboardHand)

  const clef = keyboardHand === 'LH'
    ? 'bass'
    : keyboardHand === 'RH'
      ? 'treble'
      : getDefaultClefForInstrument(preset?.fullName || fullName)

  return {
    id: `builtin-staff-${index + 1}-${fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    fullName: normalizeDeskListSpacing(fullName),
    secondLine: '',
    abbreviation: abbreviationParts.filter(Boolean).join(' '),
    secondLineAbbr: '',
    nameOffsetX: -2,
    spatiumOverride: 0,
    clefScale: 1,
    clefOffsetX: 0,
    clefOffsetY: 0,
    clef,
    clefAnnotation: '',
    timeSignature: '',
    showName: true,
    gapAfter: 0,
  }
}

const createGroup = (
  id,
  startStaffIndex,
  endStaffIndex,
  connectorType = 'BRACKET',
  overrides = {}
) => {
  const {
    connectorVariant: overrideConnectorVariant,
    connectorOptions: overrideConnectorOptions = {},
    ...restOverrides
  } = overrides

  const defaultConnectorVariant =
    connectorType === 'BRACKET'
      ? 'custom-bracket-v1'
      : connectorType === 'BRACE'
        ? 'custom-brace-v1'
        : 'native'

  const defaultConnectorOptions =
    connectorType === 'BRACKET'
      ? { lineWidth: 2.35, hookVerticalOffset: 2 }
      : connectorType === 'BRACE'
        ? { width: 6 }
        : {}

  return {
    id,
    startStaffIndex,
    endStaffIndex,
    connectorType,
    connectorVariant: overrideConnectorVariant || defaultConnectorVariant,
    connectorOptions: {
      ...defaultConnectorOptions,
      ...overrideConnectorOptions,
    },
    name: '',
    showGroupName: false,
    abbreviation: '',
    showGroupFullName: false,
    showGroupAbbreviatedName: false,
    fontSize: 24,
    textStyles: [],
    nameOffsetX: -2,
    xOffset: 0,
    spaceAfter: 0,
    ...restOverrides,
  }
}

const MARGINALIA_DEFAULTS = Object.freeze({
  title: { fontFamily: 'Georgia, serif', fontSize: 28, align: 'left' },
  subtitle: { fontFamily: 'Georgia, serif', fontSize: 16, align: 'left' },
  lyricist: { fontFamily: 'Georgia, serif', fontSize: 14, align: 'left' },
  composer: { fontFamily: 'Georgia, serif', fontSize: 14, align: 'right' },
  arranger: { fontFamily: 'Georgia, serif', fontSize: 14, align: 'right' },
})

const createMarginaliaField = (fieldKey, content = '') => ({
  content,
  x: 0,
  y: 0,
  fontFamily: MARGINALIA_DEFAULTS[fieldKey].fontFamily,
  fontSize: MARGINALIA_DEFAULTS[fieldKey].fontSize,
  align: MARGINALIA_DEFAULTS[fieldKey].align,
  prefixText: ['lyricist', 'composer', 'arranger'].includes(fieldKey) ? fieldKey : '',
  prefixX: 0,
  prefixY: ['lyricist', 'composer', 'arranger'].includes(fieldKey) ? 2 : 0,
  prefixFontFamily: MARGINALIA_DEFAULTS[fieldKey].fontFamily,
  prefixFontSize: MARGINALIA_DEFAULTS[fieldKey].fontSize,
})

const createMarginaliaData = (name, isTemplate = false) => ({
  title: createMarginaliaField('title', isTemplate ? name : ''),
  subtitle: createMarginaliaField('subtitle', isTemplate ? '2026' : ''),
  lyricist: createMarginaliaField('lyricist', isTemplate ? 'unknown' : ''),
  composer: createMarginaliaField('composer', isTemplate ? 'unknown' : ''),
  arranger: createMarginaliaField('arranger', isTemplate ? 'unknown' : ''),
})

const createCustomStaffGaps = (staffCount, gapByAfterStaffIndex = {}, defaultGap = 0) =>
  Array.from(
    { length: Math.max(staffCount - 1, 0) },
    (_, index) => gapByAfterStaffIndex[index] ?? defaultGap
  )

const createUniformStaffOverrides = (staffCount, overrides = {}) =>
  Object.fromEntries(
    Array.from({ length: Math.max(0, staffCount) }, (_, index) => [index, { ...overrides }])
  )

const createEmptyStaffNames = (staffCount) =>
  Array.from({ length: Math.max(0, staffCount) }, () => '')

const createEmptyExamplePreset = (
  lineCount,
  {
    spatiumValue = 9,
  } = {}
) =>
  createBuiltInPreset(
    `example-${lineCount}-line`,
    `${lineCount}-line Example`,
    createEmptyStaffNames(lineCount),
    {
      layout: {
        systemsPerPage: 1,
        verticalAlignment: 'spread',
        showLeftBarline: false,
        showRightBarline: false,
        spatiumValue,
        customStaffGaps: createCustomStaffGaps(lineCount),
      },
      instrumentNames: {
        showInstrumentNames: false,
      },
      staffOverrides: createUniformStaffOverrides(lineCount, {
        clef: '',
        clefAnnotation: '',
        fullName: '',
        abbreviation: '',
        secondLine: '',
        secondLineAbbr: '',
        showName: false,
        showFullName: false,
        showAbbreviatedName: false,
      }),
      groups: [],
    }
  )

const createBuiltInPreset = (
  id,
  name,
  staffNames,
  {
    paper = {},
    layout = {},
    instrumentNames = {},
    groups = [],
    staffOverrides = {},
  } = {}
) => {
  const staffCount = staffNames.length
  const isTemplate = id.startsWith('template-')
  const selectedStaffOption = STAFF_PRESET_OPTIONS.has(String(staffCount))
    ? String(staffCount)
    : 'custom'
  const isSpreadLayout = layout.verticalAlignment === 'spread'

  return {
    id,
    name,
    updatedAt: 'Built in',
    source: 'example',
    data: {
      paper: {
        size: paper.size || 'A4',
        orientation: paper.orientation || 'portrait',
        margins: {
          top: 80,
          right: 80,
          bottom: 80,
          left: 80,
          ...(paper.margins || {}),
        },
      },
      layout: {
        selectedStaffOption,
        customStaffCountInput: selectedStaffOption === 'custom' ? String(staffCount) : '',
        systemsPerPage: 1,
        systemSpacing: 50,
        verticalAlignment: 'top',
        interStaveSpacing: isSpreadLayout ? -1 : 0,
        customStaffGaps: [],
        showLeftBarline: true,
        showRightBarline: true,
        spatiumValue: 9,
        spaceAboveStaffLn: 4,
        spaceBelowStaffLn: 4,
        ...layout,
      },
      instrumentNames: {
        showInstrumentNames: true,
        nameDisplayMode: 'full',
        autoIndentForNames: true,
        nameDistanceSpatium: 1.5,
        repeatedNameDistanceSpatium: 1,
        abbreviateAfterFirstSystem: false,
        nameFontSize: 24,
        secondLineFontStyle: 'normal',
        nameTextDecorations: [],
        secondLineTextDecorations: [],
        ...instrumentNames,
      },
      marginalia: {
        fields: createMarginaliaData(name, isTemplate),
        showFrameBorder: false,
        showSystemBorders: false,
      },
      staves: staffNames.map((staffName, index) => ({
        ...createStaff(staffName, index),
        ...(staffOverrides[index] || {}),
      })),
      systems: [
        {
          id: `${id}-system-0`,
          measureRange: null,
          groups,
        },
      ],
    },
  }
}

export const BUILT_IN_PRESETS = Object.freeze([
  createEmptyExamplePreset(8, { spatiumValue: 10 }),
  createEmptyExamplePreset(9, { spatiumValue: 10 }),
  createEmptyExamplePreset(10, { spatiumValue: 9.5 }),
  createEmptyExamplePreset(12, { spatiumValue: 9 }),
  createEmptyExamplePreset(14, { spatiumValue: 8.5 }),
  createEmptyExamplePreset(16, { spatiumValue: 8 }),
  createBuiltInPreset(
    'template-string-orchestra',
    'String Orchestra',
    ['Violin I', 'Violin II', 'Viola', 'Violoncello', 'Contrabass'],
    {
      layout: {
        systemsPerPage: 3,
        systemSpacing: 20,
        verticalAlignment: 'spread',
        spatiumValue: 7.25,
        customStaffGaps: [4, 7, 4, 4],
      },
      groups: [
        createGroup('string-orchestra-group', 0, 4, 'BRACKET'),
      ],
    }
  ),
  createBuiltInPreset(
    'template-classical-orchestra',
    'Classical Orchestra',
    [
      'Flute',
      'Oboe',
      'Clarinet in Bb',
      'Bassoon',
      'Horn in F',
      'Trumpet in Bb',
      'Timpani',
      'Violin I',
      'Violin II',
      'Viola',
      'Violoncello',
      'Contrabass',
    ],
    {
      layout: {
        verticalAlignment: 'spread',
        spatiumValue: 8,
        customStaffGaps: [0, 0, 0, 16, 0, 24, 24, 0, 0, 0, 0],
      },
      groups: [
        createGroup('classical-woodwinds', 0, 3, 'BRACKET'),
        createGroup('classical-brass', 4, 5, 'BRACKET'),
        createGroup('classical-strings', 7, 11, 'BRACKET'),
      ],
    }
  ),
  createBuiltInPreset(
    'template-woodwind-quintet',
    'Woodwind Quintet',
    ['Flute', 'Oboe', 'Clarinet in Bb', 'Horn in F', 'Bassoon'],
    {
      layout: {
        systemsPerPage: 3,
        systemSpacing: 20,
        verticalAlignment: 'spread',
        spatiumValue: 7.25,
        customStaffGaps: [4, 7, 4, 4],
      },
      instrumentNames: {
        nameFontSize: 16,
        abbreviateAfterFirstSystem: true,
      },
      groups: [
        createGroup('woodwind-quintet-group', 0, 4, 'BRACKET'),
      ],
    }
  ),
  createBuiltInPreset(
    'template-string-quartet',
    'String Quartet',
    ['Violin I', 'Violin II', 'Viola', 'Violoncello'],
    {
      layout: {
        systemsPerPage: 3,
        systemSpacing: 20,
        verticalAlignment: 'spread',
        spatiumValue: 8,
        customStaffGaps: [5, 9, 5],
      },
      instrumentNames: {
        nameFontSize: 16,
        abbreviateAfterFirstSystem: true,
      },
      groups: [
        createGroup('string-quartet-group', 0, 3, 'BRACKET'),
      ],
    }
  ),
  createBuiltInPreset(
    'template-string-quintet',
    'String Quintet',
    ['Violin I', 'Violin II', 'Viola I', 'Viola II', 'Violoncello'],
    {
      layout: {
        systemsPerPage: 3,
        systemSpacing: 20,
        verticalAlignment: 'spread',
        selectedStaffOption: 'custom',
        customStaffCountInput: '5',
        spatiumValue: 7.25,
        customStaffGaps: [4, 7, 4, 4],
      },
      instrumentNames: {
        nameFontSize: 16,
        abbreviateAfterFirstSystem: true,
      },
      groups: [
        createGroup('string-quintet-group', 0, 4, 'BRACKET'),
      ],
    }
  ),
  createBuiltInPreset(
    'template-piano-solo',
    'Piano Solo',
    ['Piano RH', 'Piano LH'],
    {
      layout: {
        systemsPerPage: 6,
        systemSpacing: 22,
        spatiumValue: 9,
        customStaffGaps: [8],
      },
      instrumentNames: {
        abbreviateAfterFirstSystem: true,
        nameFontSize: 24,
        nameDistanceSpatium: 6,
      },
      staffOverrides: {
        0: { showName: false },
        1: { showName: false },
      },
      groups: [
        createGroup('piano-solo-group', 0, 1, 'BRACE', {
          connectorVariant: 'native',
          name: 'Piano',
          abbreviation: 'Pno.',
          showGroupName: true,
          showGroupFullName: true,
          showGroupAbbreviatedName: false,
          fontSize: 24,
          xOffset: 4,
        }),
      ],
    }
  ),
  createBuiltInPreset(
    'template-two-pianos',
    '2 Pianos',
    ['Piano I RH', 'Piano I LH', 'Piano II RH', 'Piano II LH'],
    {
      layout: {
        systemsPerPage: 3,
        systemSpacing: 22,
        verticalAlignment: 'spread',
        selectedStaffOption: '4',
        spatiumValue: 8.5,
        customStaffGaps: [8, 14, 8],
      },
      instrumentNames: {
        nameFontSize: 16,
        abbreviateAfterFirstSystem: true,
      },
      staffOverrides: {
        0: { showName: false },
        1: { showName: false },
        2: { showName: false },
        3: { showName: false },
      },
      groups: [
        createGroup('two-pianos-first', 0, 1, 'BRACE', {
          connectorVariant: 'native',
          name: 'Piano I',
          abbreviation: 'I',
          showGroupName: true,
          showGroupFullName: true,
          showGroupAbbreviatedName: true,
        }),
        createGroup('two-pianos-second', 2, 3, 'BRACE', {
          connectorVariant: 'native',
          name: 'Piano II',
          abbreviation: 'II',
          showGroupName: true,
          showGroupFullName: true,
          showGroupAbbreviatedName: true,
        }),
      ],
    }
  ),
  createBuiltInPreset(
    'template-voice-and-piano',
    'Voice and Piano',
    ['Voice', 'Piano RH', 'Piano LH'],
    {
      layout: {
        systemsPerPage: 4,
        systemSpacing: 22,
        selectedStaffOption: 'custom',
        customStaffCountInput: '3',
        spatiumValue: 9,
        customStaffGaps: [18, 8],
      },
      instrumentNames: {
        abbreviateAfterFirstSystem: true,
        nameDistanceSpatium: 5,
        nameFontSize: 24,
      },
      staffOverrides: {
        0: { showAbbreviatedName: false },
        1: { showName: false, showFullName: false, showAbbreviatedName: false },
        2: { showName: false, showFullName: false, showAbbreviatedName: false },
      },
      groups: [
        createGroup('voice-piano-voice-line', 0, 0, 'SINGLE', {
          xOffset: 2,
        }),
        createGroup('voice-piano-piano-group', 1, 2, 'BRACE', {
          connectorVariant: 'native',
          name: 'Piano',
          abbreviation: 'Pno.',
          showGroupName: true,
          showGroupFullName: true,
          showGroupAbbreviatedName: false,
          fontSize: 24,
          xOffset: 5,
        }),
      ],
    }
  ),
  createBuiltInPreset(
    'template-large-orchestra',
    'Large Orchestra',
    [
      'Piccolo',
      'Flute 1,2',
      'Oboe 1,2',
      'English Horn',
      'Clarinet in Bb 1,2',
      'Bass Clarinet',
      'Bassoon 1,2',
      'Contrabassoon',
      'Horns 1,3',
      'Horns 2,4',
      'Trumpet in C 1,2',
      'Trombone 1,2',
      'Bass Trombone',
      'Tuba',
      'Timpani',
      'Percussion 1',
      'Percussion 2',
      'Harp 1 RH',
      'Harp 1 LH',
      'Harp 2 RH',
      'Harp 2 LH',
      'Piano RH',
      'Piano LH',
      'Soprano',
      'Alto',
      'Tenor',
      'Bass',
      'Violin I',
      'Violin II',
      'Viola',
      'Violoncello',
      'Contrabass',
    ],
    {
      paper: {
        size: 'A3',
        orientation: 'portrait',
      },
      layout: {
        systemsPerPage: 1,
        selectedStaffOption: 'custom',
        customStaffCountInput: '32',
        verticalAlignment: 'spread',
        spatiumValue: 4.5,
        customStaffGaps: createCustomStaffGaps(32, {
          7: 31.5,
          9: 31.5,
          13: 31.5,
          16: 31.5,
          18: 31.5,
          20: 31.5,
          22: 31.5,
          26: 31.5,
        }),
      },
      instrumentNames: {
        nameFontSize: 16,
        abbreviateAfterFirstSystem: true,
      },
      staffOverrides: {
        17: { showName: false },
        18: { showName: false },
        19: { showName: false },
        20: { showName: false },
        21: { showName: false },
        22: { showName: false },
      },
      groups: [
        createGroup('large-orchestra-woodwinds', 0, 7, 'BRACKET', { xOffset: 1.5, fontSize: 16, connectorOptions: { lineWidth: 2.35, hookVerticalOffset: 2 } }),
        createGroup('large-orchestra-horns', 8, 9, 'BRACKET', { xOffset: 1.5, fontSize: 16, connectorOptions: { lineWidth: 2.35, hookVerticalOffset: 2 } }),
        createGroup('large-orchestra-brass', 10, 13, 'BRACKET', { xOffset: 1.5, fontSize: 16, connectorOptions: { lineWidth: 2.35, hookVerticalOffset: 2 } }),
        createGroup('large-orchestra-percussion', 14, 16, 'BRACKET', { xOffset: 1.5, fontSize: 16, connectorOptions: { lineWidth: 2.35, hookVerticalOffset: 2 } }),
        createGroup('large-orchestra-harp-1', 17, 18, 'BRACE', {
          connectorVariant: 'custom-brace-v1',
          connectorOptions: { width: 8 },
          name: 'Harp 1',
          abbreviation: 'Hp. 1',
          showGroupName: true,
          showGroupFullName: true,
          showGroupAbbreviatedName: true,
          fontSize: 16,
        }),
        createGroup('large-orchestra-harp-2', 19, 20, 'BRACE', {
          connectorVariant: 'custom-brace-v1',
          connectorOptions: { width: 8 },
          name: 'Harp 2',
          abbreviation: 'Hp. 2',
          showGroupName: true,
          showGroupFullName: true,
          showGroupAbbreviatedName: true,
          fontSize: 16,
        }),
        createGroup('large-orchestra-piano', 21, 22, 'BRACE', {
          connectorVariant: 'custom-brace-v1',
          connectorOptions: { width: 6 },
          name: 'Piano',
          abbreviation: 'Pno.',
          showGroupName: true,
          showGroupFullName: true,
          showGroupAbbreviatedName: true,
          fontSize: 16,
        }),
        createGroup('large-orchestra-choir', 23, 26, 'BRACKET', { xOffset: 1.5, fontSize: 16, connectorOptions: { lineWidth: 2.35, hookVerticalOffset: 2 } }),
        createGroup('large-orchestra-strings', 27, 31, 'BRACKET', { xOffset: 1.5, fontSize: 16, connectorOptions: { lineWidth: 2.35, hookVerticalOffset: 2 } }),
      ],
    }
  ),
  createBuiltInPreset(
    'template-regular-orchestra',
    'Regular Orchestra',
    [
      'Flute 1,2',
      'Oboe 1,2',
      'Clarinet in Bb 1,2',
      'Bassoon 1,2',
      'Contrabassoon',
      'Horns 1,3',
      'Horns 2,4',
      'Trumpet in C 1,2',
      'Trombone 1,2',
      'Bass Trombone',
      'Timpani',
      'Violin I',
      'Violin II',
      'Viola',
      'Violoncello',
      'Contrabass',
    ],
    {
      layout: {
        systemsPerPage: 1,
        selectedStaffOption: '16',
        verticalAlignment: 'spread',
        spatiumValue: 7.25,
        customStaffGaps: createCustomStaffGaps(16, {
          4: 10,
          6: 10,
          9: 12,
          10: 14,
        }),
      },
      instrumentNames: {
        abbreviateAfterFirstSystem: true,
        nameFontSize: 18,
      },
      staffOverrides: createUniformStaffOverrides(16, {
        nameOffsetX: -2,
      }),
      groups: [
        createGroup('regular-orchestra-woodwinds', 0, 4, 'BRACKET', { fontSize: 18, nameOffsetX: -2 }),
        createGroup('regular-orchestra-horns', 5, 6, 'BRACKET', { fontSize: 18, nameOffsetX: -2 }),
        createGroup('regular-orchestra-brass', 7, 9, 'BRACKET', { fontSize: 18, nameOffsetX: -2 }),
        createGroup('regular-orchestra-strings', 11, 15, 'BRACKET', { fontSize: 18, nameOffsetX: -2 }),
      ],
    }
  ),
])
