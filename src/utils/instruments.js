const RAW_INSTRUMENT_PRESETS = [
  { fullName: 'Violin I', abbreviation: 'Vl. I' },
  { fullName: 'Violin II', abbreviation: 'Vl. II' },
  { fullName: 'Viola', abbreviation: 'Vla.' },
  { fullName: 'Violoncello', abbreviation: 'Vc.' },
  { fullName: 'Contrabass', abbreviation: 'Cb.' },
  { fullName: 'Double Bass', abbreviation: 'D.B.' },
  { fullName: 'Flute', abbreviation: 'Fl.' },
  { fullName: 'Piccolo', abbreviation: 'Picc.' },
  { fullName: 'Oboe', abbreviation: 'Ob.' },
  { fullName: 'English Horn', abbreviation: 'E.H.' },
  { fullName: 'Clarinet in Bb', abbreviation: 'Cl.' },
  { fullName: 'Clarinet in A', abbreviation: 'Cl. (A)' },
  { fullName: 'Bass Clarinet', abbreviation: 'B. Cl.' },
  { fullName: 'Bassoon', abbreviation: 'Bsn.' },
  { fullName: 'Contrabassoon', abbreviation: 'C. Bsn.' },
  { fullName: 'Horn in F', abbreviation: 'Hn.' },
  { fullName: 'Trumpet in Bb', abbreviation: 'Tpt.' },
  { fullName: 'Trumpet in C', abbreviation: 'Tpt. (C)' },
  { fullName: 'Trombone', abbreviation: 'Tbn.' },
  { fullName: 'Bass Trombone', abbreviation: 'B. Tbn.' },
  { fullName: 'Tuba', abbreviation: 'Tba.' },
  { fullName: 'Timpani', abbreviation: 'Timp.' },
  { fullName: 'Percussion', abbreviation: 'Perc.' },
  { fullName: 'Snare Drum', abbreviation: 'S.D.' },
  { fullName: 'Bass Drum', abbreviation: 'B.D.' },
  { fullName: 'Cymbals', abbreviation: 'Cym.' },
  { fullName: 'Triangle', abbreviation: 'Tri.' },
  { fullName: 'Glockenspiel', abbreviation: 'Glock.' },
  { fullName: 'Xylophone', abbreviation: 'Xyl.' },
  { fullName: 'Vibraphone', abbreviation: 'Vib.' },
  { fullName: 'Marimba', abbreviation: 'Mar.' },
  { fullName: 'Piano', abbreviation: 'Pno.' },
  { fullName: 'Celesta', abbreviation: 'Cel.' },
  { fullName: 'Harpsichord', abbreviation: 'Hpsd.' },
  { fullName: 'Organ', abbreviation: 'Org.' },
  { fullName: 'Harp', abbreviation: 'Hp.' },
  { fullName: 'Soprano', abbreviation: 'S.' },
  { fullName: 'Alto', abbreviation: 'A.' },
  { fullName: 'Tenor', abbreviation: 'T.' },
  { fullName: 'Baritone', abbreviation: 'Bar.' },
  { fullName: 'Bass', abbreviation: 'B.' },
  { fullName: 'Choir', abbreviation: 'Ch.' },
  { fullName: 'Guitar', abbreviation: 'Gtr.' },
  { fullName: 'Electric Guitar', abbreviation: 'E. Gtr.' },
  { fullName: 'Bass Guitar', abbreviation: 'B. Gtr.' },
  { fullName: 'Accordion', abbreviation: 'Acc.' },
  { fullName: 'Recorder', abbreviation: 'Rec.' },
]

const collator = new Intl.Collator('en', { sensitivity: 'base' })

const normalize = (value = '') =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')

const isSubsequence = (needle, haystack) => {
  if (!needle) return true
  let needleIndex = 0

  for (const char of haystack) {
    if (char === needle[needleIndex]) {
      needleIndex += 1
      if (needleIndex === needle.length) return true
    }
  }

  return false
}

export const INSTRUMENT_PRESETS = Object.freeze(
  [...RAW_INSTRUMENT_PRESETS].sort((a, b) => collator.compare(a.fullName, b.fullName))
)

export function findInstrumentPresetByName(name) {
  const normalizedName = normalize(name)
  if (!normalizedName) return null

  return INSTRUMENT_PRESETS.find((preset) => normalize(preset.fullName) === normalizedName) || null
}

export function matchesInstrumentQuery(preset, query) {
  const normalizedQuery = normalize(query)
  if (!normalizedQuery) return true

  const searchableValues = [
    normalize(preset.fullName),
    normalize(preset.abbreviation),
  ]

  return searchableValues.some((value) =>
    value.includes(normalizedQuery) || isSubsequence(normalizedQuery, value)
  )
}

export function getDefaultClefForInstrument(name) {
  const normalizedName = normalize(name)
  if (!normalizedName) return ''

  if (
    normalizedName.includes('viola') ||
    normalizedName.includes('altoviola')
  ) {
    return 'alto'
  }

  if (
    normalizedName.includes('cello') ||
    normalizedName.includes('violoncello') ||
    normalizedName.includes('contrabass') ||
    normalizedName.includes('doublebass') ||
    normalizedName.includes('bassoon') ||
    normalizedName.includes('contrabassoon') ||
    normalizedName.includes('trombone') ||
    normalizedName.includes('basstrombone') ||
    normalizedName.includes('tuba') ||
    normalizedName === 'bass'
  ) {
    return 'bass'
  }

  if (
    normalizedName.includes('timpani') ||
    normalizedName.includes('percussion') ||
    normalizedName.includes('snaredrum') ||
    normalizedName.includes('bassdrum') ||
    normalizedName.includes('cymbals') ||
    normalizedName.includes('triangle') ||
    normalizedName.includes('glockenspiel') ||
    normalizedName.includes('xylophone') ||
    normalizedName.includes('vibraphone') ||
    normalizedName.includes('marimba')
  ) {
    return 'percussion'
  }

  return 'treble'
}
