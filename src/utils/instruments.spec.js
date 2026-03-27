import { describe, expect, it } from 'vitest'
import {
  INSTRUMENT_PRESETS,
  findInstrumentPresetByName,
  getDefaultClefForInstrument,
  matchesInstrumentQuery,
} from './instruments.js'

describe('INSTRUMENT_PRESETS', () => {
  it('sorts presets alphabetically by full name', () => {
    expect(INSTRUMENT_PRESETS[0].fullName).toBe('Accordion')
    expect(INSTRUMENT_PRESETS.at(-1).fullName).toBe('Xylophone')
  })
})

describe('findInstrumentPresetByName', () => {
  it('matches names case-insensitively', () => {
    expect(findInstrumentPresetByName('bass clarinet')?.abbreviation).toBe('B. Cl.')
  })

  it('returns null for custom names', () => {
    expect(findInstrumentPresetByName('Custom Ensemble')).toBeNull()
  })
})

describe('matchesInstrumentQuery', () => {
  it('matches substrings', () => {
    expect(matchesInstrumentQuery({ fullName: 'Bass Clarinet', abbreviation: 'B. Cl.' }, 'clar')).toBe(true)
  })

  it('matches abbreviations', () => {
    expect(matchesInstrumentQuery({ fullName: 'Bass Clarinet', abbreviation: 'B. Cl.' }, 'bcl')).toBe(true)
  })

  it('matches fuzzy subsequences', () => {
    expect(matchesInstrumentQuery({ fullName: 'Contrabassoon', abbreviation: 'C. Bsn.' }, 'cbsn')).toBe(true)
  })

  it('rejects unrelated queries', () => {
    expect(matchesInstrumentQuery({ fullName: 'Flute', abbreviation: 'Fl.' }, 'trom')).toBe(false)
  })
})

describe('getDefaultClefForInstrument', () => {
  it('returns alto for viola', () => {
    expect(getDefaultClefForInstrument('Viola')).toBe('alto')
  })

  it('returns bass for lower instruments', () => {
    expect(getDefaultClefForInstrument('Bassoon')).toBe('bass')
    expect(getDefaultClefForInstrument('Violoncello')).toBe('bass')
  })

  it('returns percussion for timpani and percussion', () => {
    expect(getDefaultClefForInstrument('Timpani')).toBe('percussion')
    expect(getDefaultClefForInstrument('Percussion')).toBe('percussion')
  })

  it('falls back to treble', () => {
    expect(getDefaultClefForInstrument('Flute')).toBe('treble')
  })
})
