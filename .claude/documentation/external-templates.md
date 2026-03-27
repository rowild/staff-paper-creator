# External Templates

This file documents the intended structure for externally defined staff-paper templates.

The app does not yet import external template files directly. The format below is the structure to target when that feature is implemented.

## Purpose

An external template should be able to define:

- paper size, orientation, and margins
- layout behavior such as systems-per-page and spread mode
- instrument-name behavior
- marginalia defaults
- staves, including optional per-staff spacing
- system groups such as brackets and braces
- custom connector variants and connector options
- separate full-name and abbreviated-name visibility rules for staff and group labels

## Top-Level Shape

Each template should be a JSON object like this:

```json
{
  "id": "template-large-orchestra",
  "name": "Large Orchestra",
  "updatedAt": "Built in",
  "source": "example",
  "data": {
    "paper": {},
    "layout": {},
    "instrumentNames": {},
    "marginalia": {},
    "staves": [],
    "systems": []
  }
}
```

## Required And Optional Fields

### `id`

String. Stable unique identifier.

Example:

```json
"id": "template-large-orchestra"
```

### `name`

String. Human-readable preset name shown in the UI.

### `updatedAt`

String. For built-in presets this can be a label like `"Built in"`. For imported presets this could be an ISO timestamp or any user-facing label.

### `source`

String. Current built-ins use values such as `"example"`. Imported templates could later use something like `"external"`.

### `data.paper`

Defines page format.

```json
{
  "size": "A3",
  "orientation": "portrait",
  "margins": {
    "top": 50,
    "right": 50,
    "bottom": 50,
    "left": 50
  }
}
```

Supported paper sizes currently match the app’s built-in paper definitions.

### `data.layout`

Defines page layout and spacing behavior.

```json
{
  "selectedStaffOption": "custom",
  "customStaffCountInput": "32",
  "systemsPerPage": 1,
  "systemSpacing": 50,
  "verticalAlignment": "spread",
  "interStaveSpacing": -1,
  "showLeftBarline": true,
  "showRightBarline": true,
  "rightBarlineSpanMode": "groups-only",
  "spatiumValue": 4.5,
  "spaceAboveStaffLn": 4,
  "spaceBelowStaffLn": 4,
  "customStaffGaps": []
}
```

Notes:

- `verticalAlignment: "spread"` means the remaining available vertical space is distributed automatically.
- `interStaveSpacing: -1` is the current "auto" value.
- `customStaffGaps` should be treated as a legacy/internal fallback field.
- For human-authored templates, prefer `staves[].gapAfter` and `systems[].groups[].spaceAfter`.

### `data.instrumentNames`

Controls name rendering.

```json
{
  "showInstrumentNames": true,
  "nameDisplayMode": "full",
  "autoIndentForNames": true,
  "nameDistanceSpatium": 1.5,
  "repeatedNameDistanceSpatium": 1,
  "abbreviateAfterFirstSystem": true,
  "nameFontFamily": "serif",
  "nameFontSize": 16,
  "nameFontWeight": "normal",
  "nameFontStyle": "normal",
  "nameTextDecorations": [],
  "secondLineFontFamily": "serif",
  "secondLineFontSize": 12,
  "secondLineFontWeight": "normal",
  "secondLineFontStyle": "italic",
  "secondLineTextDecorations": [],
  "useSecondLineInAbbr": false,
  "moveSecondLineToFirst": false
}
```

### `data.marginalia`

Defines title and credit defaults.

```json
{
  "show": true,
  "showFrameBorder": false,
  "showSystemBorders": false,
  "fields": {
    "title": { "content": "Large Orchestra" },
    "subtitle": { "content": "2026" },
    "lyricist": { "content": "unknown" },
    "composer": { "content": "unknown" },
    "arranger": { "content": "unknown" }
  }
}
```

The app also supports the richer marginalia field model used in saved presets, including font family, size, offsets, alignment, prefix text, and text styles.

## Staves

`data.staves` is an array of staff definitions.

Example:

```json
{
  "id": "staff-1",
  "fullName": "Flute 1, 2",
  "secondLine": "",
  "abbreviation": "Fl. 1, 2",
  "secondLineAbbr": "",
  "clef": "treble",
  "clefAnnotation": "",
  "timeSignature": "",
  "showName": true,
  "showFullName": true,
  "showAbbreviatedName": true,
  "gapAfter": 0
}
```

### Staff Fields

- `id`: unique staff id
- `fullName`: main instrument label
- `secondLine`: optional second line such as `"in Bb"`
- `abbreviation`: abbreviated first line
- `secondLineAbbr`: abbreviated second line
- `clef`: for example `treble`, `bass`, `alto`, `tenor`, `percussion`
- `clefAnnotation`: for example `8va` or `8vb`
- `timeSignature`: for example `4/4`, `6/8`, `C`, `C|`
- `showName`: legacy all-modes visibility flag retained for backward compatibility
- `showFullName`: whether the full staff name may render
- `showAbbreviatedName`: whether the abbreviated staff name may render
- `gapAfter`: explicit extra spacing after this staff

### `gapAfter`

This is the preferred human-facing way to define per-staff spacing.

Example:

```json
{
  "fullName": "Bass Clarinet",
  "abbreviation": "B. Cl.",
  "clef": "treble",
  "gapAfter": 18
}
```

That value means:

- after this staff, reserve `18px`
- if spread mode is enabled, this explicit gap is preserved
- only the remaining unclaimed vertical space is distributed automatically

## Systems

`data.systems` is an array because the app supports multi-system-per-page presets. In current built-ins there is usually one logical system definition that gets repeated.

```json
[
  {
    "id": "template-large-orchestra-system-0",
    "measureRange": null,
    "groups": []
  }
]
```

### `measureRange`

Reserved for future note-content use. Leave as `null` for current templates.

## Groups

Groups define brackets, braces, and related group-name settings.

Example:

```json
{
  "id": "large-orchestra-woodwinds",
  "startStaffIndex": 0,
  "endStaffIndex": 7,
  "connectorType": "BRACKET",
  "connectorVariant": "custom-bracket-v1",
  "connectorOptions": {
    "lineWidth": 2.35
  },
  "name": "",
  "abbreviation": "",
  "showGroupName": false,
  "showGroupFullName": false,
  "showGroupAbbreviatedName": false,
  "fontSize": 16,
  "textStyles": [],
  "xOffset": 1.5,
  "spaceAfter": 31.5
}
```

### Group Fields

- `id`: stable group identifier
- `startStaffIndex`: first staff index in the group
- `endStaffIndex`: last staff index in the group
- `connectorType`: one of `BRACKET`, `BRACE`, `SINGLE`, `SINGLE_RIGHT`, `DOUBLE`, etc.
- `connectorVariant`: renderer variant such as `native`, `custom-brace-v1`, `custom-bracket-v1`, `custom-bracket-plain-v1`, `custom-single-v1`, or `custom-double-v1`
- `connectorOptions`: renderer-specific configuration object
- `name`: optional group label
- `abbreviation`: optional repeated-system group label
- `showGroupName`: legacy all-modes visibility flag
- `showGroupFullName`: whether the full group label may render
- `showGroupAbbreviatedName`: whether the abbreviated group label may render
- `fontSize`: label font size in px
- `textStyles`: array such as `["bold", "italic"]`
- `xOffset`: horizontal offset in pixels
- `spaceAfter`: explicit spacing after the group’s last staff

### `spaceAfter`

This is the preferred human-facing way to define section spacing.

Example:

```json
{
  "id": "brass",
  "startStaffIndex": 10,
  "endStaffIndex": 13,
  "connectorType": "BRACKET",
  "spaceAfter": 24
}
```

That value means:

- after the group’s last staff, reserve `24px`
- if a staff at the same index also defines `gapAfter`, the staff value wins

## Gap Precedence

The intended precedence for externally authored templates is:

1. `staves[index].gapAfter`
2. `systems[*].groups[*].spaceAfter`
3. `data.layout.customStaffGaps[index]` as legacy fallback only

This lets templates stay readable for humans while still remaining compatible with the app’s older saved-preset shape.

## Connector Variants

### Native

```json
{
  "connectorType": "BRACE",
  "connectorVariant": "native",
  "connectorOptions": {}
}
```

### Custom Brace

```json
{
  "connectorType": "BRACE",
  "connectorVariant": "custom-brace-v1",
  "connectorOptions": {
    "width": 8,
    "lineWidth": 1.4,
    "flare": 0.82,
    "waist": 0.12,
    "inset": 2
  }
}
```

### Custom Bracket With Wings

```json
{
  "connectorType": "BRACKET",
  "connectorVariant": "custom-bracket-v1",
  "connectorOptions": {
    "lineWidth": 2.35,
    "hookWidth": 8,
    "hookDepth": 6,
    "hookVerticalOffset": 0
  }
}
```

### Custom Bracket Without Wings

```json
{
  "connectorType": "BRACKET",
  "connectorVariant": "custom-bracket-plain-v1",
  "connectorOptions": {
    "lineWidth": 2.35
  }
}
```

### Custom Single Vertical Line

```json
{
  "connectorType": "SINGLE",
  "connectorVariant": "custom-single-v1",
  "connectorOptions": {
    "lineWidth": 2.35,
    "staffOffset": 6
  }
}
```

### Custom Double Vertical Line

```json
{
  "connectorType": "DOUBLE",
  "connectorVariant": "custom-double-v1",
  "connectorOptions": {
    "lineWidth": 2.35,
    "lineGap": 2.35,
    "staffOffset": 6
  }
}
```

## Example: Large Orchestra

This is a shortened example showing the intended shape:

```json
{
  "id": "template-large-orchestra",
  "name": "Large Orchestra",
  "updatedAt": "Built in",
  "source": "example",
  "data": {
    "paper": {
      "size": "A3",
      "orientation": "portrait",
      "margins": { "top": 50, "right": 50, "bottom": 50, "left": 50 }
    },
    "layout": {
      "selectedStaffOption": "custom",
      "customStaffCountInput": "32",
      "systemsPerPage": 1,
      "systemSpacing": 50,
      "verticalAlignment": "spread",
      "interStaveSpacing": -1,
      "spatiumValue": 4.5,
      "spaceAboveStaffLn": 4,
      "spaceBelowStaffLn": 4,
      "showLeftBarline": true,
      "showRightBarline": true
    },
    "staves": [
      { "fullName": "Piccolo", "abbreviation": "Picc.", "clef": "treble", "gapAfter": 0 },
      { "fullName": "Flute 1, 2", "abbreviation": "Fl. 1, 2", "clef": "treble", "gapAfter": 0 },
      { "fullName": "Oboe 1, 2", "abbreviation": "Ob. 1, 2", "clef": "treble", "gapAfter": 0 }
    ],
    "systems": [
      {
        "id": "template-large-orchestra-system-0",
        "measureRange": null,
        "groups": [
          {
            "id": "large-orchestra-woodwinds",
            "startStaffIndex": 0,
            "endStaffIndex": 7,
            "connectorType": "BRACKET",
            "connectorVariant": "custom-bracket-v1",
            "connectorOptions": { "lineWidth": 2.35, "hookVerticalOffset": 2 },
            "xOffset": 1.5,
            "spaceAfter": 31.5,
            "name": "",
            "abbreviation": "",
            "showGroupName": false,
            "showGroupFullName": false,
            "showGroupAbbreviatedName": false,
            "fontSize": 16,
            "textStyles": []
          },
          {
            "id": "large-orchestra-piano",
            "startStaffIndex": 21,
            "endStaffIndex": 22,
            "connectorType": "BRACE",
            "connectorVariant": "custom-brace-v1",
            "connectorOptions": { "width": 6 },
            "name": "Piano",
            "abbreviation": "Pno.",
            "showGroupName": true,
            "showGroupFullName": true,
            "showGroupAbbreviatedName": true,
            "fontSize": 16,
            "spaceAfter": 31.5,
            "textStyles": []
          }
        ]
      }
    ]
  }
}
```

## Recommendation

When external template support is added later, the importer should:

- accept this JSON structure directly
- normalize missing optional fields to the app defaults
- treat `customStaffGaps` as legacy fallback, not preferred authoring format
- preserve custom connector variants and their `connectorOptions`
- preserve `gapAfter` on staves and `spaceAfter` on groups exactly as authored
- preserve `showFullName` / `showAbbreviatedName` and `showGroupFullName` / `showGroupAbbreviatedName` exactly as authored
