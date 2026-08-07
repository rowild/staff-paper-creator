<template>
  <!--
    Three columns rather than a flex row so the summary sits at the bar's true
    centre: the 1fr side columns stay equal regardless of how much wider the
    control cluster is than the wordmark.

    The grid aligns on CENTRE, not baseline. Baseline alignment across the
    whole row pushed the tallest item's box past the bar's top edge, clipping
    the wordmark. Baseline alignment now happens only where it belongs —
    inside the wordmark group, between the title and the version, which share
    a line.
  -->
  <header class="grid h-13 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-border-hairline bg-surface px-4 print-hidden">
    <!--
      The button is centred against the wordmark, not baseline-aligned to it.
      A button with no text baselines at its bottom margin edge, so including
      it in the baseline group let its 32px box decide where the 28px title
      sat — leaving the title 5px off centre in the bar. Baseline alignment is
      scoped to the two things that actually share a line: title and version.
    -->
    <div class="flex min-w-0 items-center gap-2">
      <button
        type="button"
        class="inline-flex h-8 w-8 shrink-0 items-center justify-center self-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        :aria-expanded="railOpen"
        aria-controls="quick-presets-drawer"
        :aria-label="railOpen ? 'Close quick formats' : 'Open quick formats'"
        v-tooltip="railOpen ? 'Close quick formats' : 'Open quick formats'"
        @click="$emit('toggle-rail')"
      >
        <svg class="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path v-if="railOpen" d="m10 3-5 5 5 5" />
          <path v-else d="m6 3 5 5-5 5" />
        </svg>
      </button>

      <div class="flex min-w-0 items-baseline gap-2">
        <h1 class="shrink-0 text-xl font-semibold text-text-strong">
          Staff Paper Creator
        </h1>

        <span class="tabular shrink-0 text-2xs text-text-muted">v{{ version }}</span>
      </div>
    </div>

    <!--
      A stacked label over its value, not an inline prefix. Both lines carry
      `leading-none` so their boxes hug the glyphs — the type scale's 16px
      line-height around 11px and 12px text was adding ~5px of half-leading
      between them on top of any margin, which read as a gap rather than a
      label bound to its value.
    -->
    <p class="hidden min-w-0 text-center sm:block" aria-live="polite">
      <span class="block text-2xs uppercase leading-none tracking-wide text-text-muted">
        Current configuration
      </span>
      <span class="tabular mt-1 block truncate text-xs leading-none text-text-subtle">
        {{ documentSummary }}
      </span>
    </p>

    <div class="flex shrink-0 items-center justify-end gap-2 self-center">
      <div class="flex items-center gap-1 rounded-lg border border-border-control bg-surface p-0.5">
        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center rounded text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          :disabled="zoomPercent <= ZOOM_MIN"
          aria-label="Zoom out"
          v-tooltip="'Zoom out'"
          @click="$emit('update:zoomPercent', stepZoom(zoomPercent, -1))"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
            <path d="M2 6h8" />
          </svg>
        </button>

        <span class="tabular w-12 text-center text-xs font-medium text-text-body">{{ zoomPercent }}%</span>

        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center rounded text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          :disabled="zoomPercent >= ZOOM_MAX"
          aria-label="Zoom in"
          v-tooltip="'Zoom in'"
          @click="$emit('update:zoomPercent', stepZoom(zoomPercent, 1))"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
            <path d="M2 6h8M6 2v8" />
          </svg>
        </button>
      </div>

      <ThemeToggle />

      <button
        type="button"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Save staff paper as preset"
        v-tooltip="'Save this staff paper as a preset'"
        @click="$emit('save-preset')"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V7l-4-4z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 3v6h8V3" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 17h8" />
        </svg>
      </button>

      <button
        type="button"
        class="inline-flex h-8 items-center gap-2 rounded-lg bg-success-fill px-3 text-sm font-semibold text-on-success transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Print the current staff paper"
        v-tooltip="'Print the current staff paper'"
        @click="$emit('print')"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
        </svg>
        <span class="hidden md:inline">Print</span>
      </button>

      <button
        type="button"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        :aria-expanded="drawerOpen"
        :aria-label="drawerOpen ? 'Close configuration' : 'Open configuration'"
        v-tooltip="drawerOpen ? 'Hide sidebar panels' : 'Show sidebar panels'"
        @click="$emit('toggle-drawer')"
      >
        <svg v-if="drawerOpen" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup>
import ThemeToggle from './ThemeToggle.vue'
import { ZOOM_MAX, ZOOM_MIN, stepZoom } from '../utils/viewportControls.js'

defineProps({
  documentSummary: { type: String, default: '' },
  version: { type: String, default: '' },
  zoomPercent: { type: Number, required: true },
  drawerOpen: { type: Boolean, default: false },
  railOpen: { type: Boolean, default: false },
})

defineEmits(['update:zoomPercent', 'toggle-drawer', 'toggle-rail', 'print', 'save-preset'])
</script>
