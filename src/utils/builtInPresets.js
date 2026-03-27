import { findInstrumentPresetByName, getDefaultClefForInstrument } from './instruments.js'

const STAFF_PRESET_OPTIONS = new Set(['4', '7', '10', '13', '16', '19', '22', '24'])

const createStaff = (fullName, index) => {
  const preset = findInstrumentPresetByName(fullName)

  return {
    id: `builtin-staff-${index + 1}-${fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    fullName,
    secondLine: '',
    abbreviation: preset?.abbreviation || '',
    secondLineAbbr: '',
    clef: getDefaultClefForInstrument(fullName),
    clefAnnotation: '',
    timeSignature: '',
    showName: true,
  }
}

const createGroup = (id, startStaffIndex, endStaffIndex, connectorType = 'BRACKET') => ({
  id,
  startStaffIndex,
  endStaffIndex,
  connectorType,
  name: '',
  showGroupName: false,
  textStyles: [],
  xOffset: 0,
  spaceAfter: 0,
})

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
  prefixY: 0,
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

const createBuiltInPreset = (
  id,
  name,
  staffNames,
  {
    paper = {},
    layout = {},
    instrumentNames = {},
    groups = [],
  } = {}
) => {
  const staffCount = staffNames.length
  const isTemplate = id.startsWith('template-')
  const selectedStaffOption = STAFF_PRESET_OPTIONS.has(String(staffCount))
    ? String(staffCount)
    : 'custom'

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
          top: 50,
          right: 50,
          bottom: 50,
          left: 50,
          ...(paper.margins || {}),
        },
      },
      layout: {
        selectedStaffOption,
        customStaffCountInput: selectedStaffOption === 'custom' ? String(staffCount) : '',
        systemsPerPage: 1,
        systemSpacing: 50,
        verticalAlignment: 'top',
        interStaveSpacing: 0,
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
        nameTextDecorations: [],
        secondLineTextDecorations: [],
        ...instrumentNames,
      },
      marginalia: {
        fields: createMarginaliaData(name, isTemplate),
        showFrameBorder: false,
        showSystemBorders: false,
      },
      staves: staffNames.map(createStaff),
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
  createBuiltInPreset('example-8-line', '8-line Example', [
    'Flute',
    'Oboe',
    'Clarinet in Bb',
    'Bassoon',
    'Horn in F',
    'Violin I',
    'Violin II',
    'Violoncello',
  ]),
  createBuiltInPreset('example-9-line', '9-line Example', [
    'Flute',
    'Oboe',
    'Clarinet in Bb',
    'Bassoon',
    'Horn in F',
    'Trumpet in Bb',
    'Violin I',
    'Violin II',
    'Violoncello',
  ]),
  createBuiltInPreset('example-10-line', '10-line Example', [
    'Flute',
    'Oboe',
    'Clarinet in Bb',
    'Bassoon',
    'Horn in F',
    'Trumpet in Bb',
    'Trombone',
    'Violin I',
    'Violin II',
    'Violoncello',
  ]),
  createBuiltInPreset('example-12-line', '12-line Example', [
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
  ]),
  createBuiltInPreset('example-16-line', '16-line Example', [
    'Piccolo',
    'Flute',
    'Oboe',
    'English Horn',
    'Clarinet in Bb',
    'Bassoon',
    'Horn in F',
    'Trumpet in Bb',
    'Trombone',
    'Tuba',
    'Timpani',
    'Violin I',
    'Violin II',
    'Viola',
    'Violoncello',
    'Contrabass',
  ]),
  createBuiltInPreset(
    'template-string-orchestra',
    'String Orchestra',
    ['Violin I', 'Violin II', 'Viola', 'Violoncello', 'Contrabass'],
    {
      layout: {
        spatiumValue: 10,
        customStaffGaps: [10, 18, 18, 10],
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
        systemsPerPage: 2,
        spatiumValue: 10,
        customStaffGaps: [8, 8, 12, 8],
      },
      instrumentNames: {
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
        systemsPerPage: 2,
        spatiumValue: 11,
        customStaffGaps: [8, 14, 8],
      },
      instrumentNames: {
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
        systemsPerPage: 2,
        selectedStaffOption: 'custom',
        customStaffCountInput: '5',
        spatiumValue: 10,
        customStaffGaps: [8, 14, 8, 8],
      },
      instrumentNames: {
        abbreviateAfterFirstSystem: true,
      },
      groups: [
        createGroup('string-quintet-group', 0, 4, 'BRACKET'),
      ],
    }
  ),
])
