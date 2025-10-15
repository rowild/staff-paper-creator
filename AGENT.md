# Project Overview

## Summary

This application generates printable staff paper with empty staves, allowing musicians to configure page layout parameters before printing.

## Core Features

- Supports multiple paper sizes (e.g., A4, A3, A5) selectable through a dropdown control.
- Provides a staves-per-page selector with standard options from 4 to 24 in increments of 3 and a custom value input for manual entry.
- Includes a print action that invokes the browser or system print dialog to produce the configured staff paper.

## Technology Stack

- [Vite](https://vitejs.dev/) for rapid bundling and development tooling.
- [Vue](https://vuejs.org/) as the primary UI framework.
- [VexFlow](https://www.vexflow.com/) for rendering musical notation elements.
- [Tailwind CSS](https://tailwindcss.com/) to style the interface.

## Implementation Notes

- The project uses regular JavaScript (no TypeScript) and adheres to best practices within the existing stack.

## Project Structure

```
paper-formats-vexflow/
├── public/
│   └── favicon.ico           # App icon
├── src/
│   ├── css/
│   │   └── app.css          # Tailwind imports and custom styles
│   ├── js/
│   │   └── paperUtils.js    # Paper size calculations and staff configuration
│   ├── App.vue              # Main Vue component with UI and rendering logic
│   ├── main.js              # Vue app initialization
│   └── index.html           # HTML entry point
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite configuration
└── AGENT.md                 # This file - project documentation
```

## Key Components

### Main Application (`src/App.vue`)
- Single-file Vue component containing the entire application
- Manages paper size, orientation, and staff count configuration
- Uses VexFlow to render musical staves on HTML5 canvas
- Implements reactive UI with Vue 3 Composition API

### Paper Utilities (`src/js/paperUtils.js`)
- Defines standard paper sizes (A4, A3, A5, Letter, etc.)
- Calculates pixel dimensions from millimeters based on DPI
- Computes optimal staff spacing, margins, and positioning

### Styling (`src/css/app.css`)
- Imports Tailwind CSS v4
- Includes print-specific media queries for clean output
- Custom styles for canvas container and responsive layout

## Development

### Available Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

### Configuration

- **DPI**: Set to 150 in `App.vue` for canvas rendering quality
- **Vite root**: Configured to `src/` directory
- **Public files**: Served from `/public` directory

## Dependencies

### Runtime
- `vue@^3.5.13` - UI framework
- `vexflow@^5.0.0` - Musical notation rendering
- `tailwindcss@^4.1.14` - Utility-first CSS framework

### Development
- `vite@^7.1.9` - Build tool and dev server
- `@vitejs/plugin-vue@^6.0.1` - Vue 3 support for Vite
- `@tailwindcss/vite@^4.1.14` - Tailwind CSS v4 integration

## Code Style

- Use Vue 3 Composition API with `<script setup>`
- Prefer `const` and `ref`/`computed` for reactive state
- Use ES6+ features (arrow functions, destructuring, etc.)
- Follow Vue and JavaScript best practices
- No TypeScript - plain JavaScript only

## Browser Support

Modern browsers with ES6+ support and HTML5 canvas capabilities.
