<template>
  <Teleport to="body">
    <section
      v-if="showBanner"
      class="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl rounded-xl border border-border-hairline bg-surface p-4 shadow-2xl print-hidden"
      aria-label="Analytics consent"
      role="dialog"
    >
      <div class="space-y-3">
        <div class="text-sm text-text-body">
          <h2 class="font-semibold text-text-strong">Your privacy settings</h2>
          <p class="mt-1">Choose whether this app may use optional analytics. Matomo starts only after you opt in.</p>
        </div>

        <ConsentSettings v-model="analyticsEnabled" :disabled="doNotTrack" />

        <div class="flex flex-wrap items-center justify-between gap-3">
          <button type="button" class="text-xs font-medium text-text-subtle underline hover:text-text-strong" @click="isDetailsOpen = true">
            Privacy and cookie details
          </button>
          <button type="button" class="consent-save-button" @click="saveChoices">
            Save privacy settings
          </button>
        </div>
      </div>
    </section>

  </Teleport>

  <button
    v-if="!showBanner"
    type="button"
    class="cookie-settings-trigger bg-transparent p-0 font-medium text-text-muted underline underline-offset-2 hover:text-text-strong print-hidden"
    @click="isDetailsOpen = true"
  >
    Cookies
  </button>

  <BaseModal :is-open="isDetailsOpen" title="Privacy and cookie settings" @close="isDetailsOpen = false">
    <template #main>
      <div class="space-y-4 text-sm text-text-body">
        <p>
          <strong>Current status:</strong>
          {{ statusText }}
        </p>

        <ConsentSettings v-model="analyticsEnabled" :disabled="doNotTrack" />

        <section>
          <h3 class="font-semibold text-text-strong">Who processes the data?</h3>
          <p>
            The controller is Robert Wildling, rowild. digital studio, Vienna, Austria.
            Privacy requests can be sent to
            <a class="underline hover:text-text-strong" href="mailto:hello@rowild.at">hello@rowild.at</a>.
            Analytics is processed with a self-hosted Matomo installation at
            <span class="break-all">matomo.rowild.at</span> for this site (site ID 8).
          </p>
        </section>

        <section>
          <h3 class="font-semibold text-text-strong">Purpose, data, and legal basis</h3>
          <p>
            With your consent, usage statistics are collected to understand page visits and outbound or download links and to improve the app.
            Matomo may process the visited URL and page title, referrer, approximate device and browser information, a visitor identifier, and the IP address received by the server.
            The legal basis is your consent under Article 6(1)(a) GDPR and applicable ePrivacy rules. No profiling, advertising, or sale of data is intended.
          </p>
        </section>

        <section>
          <h3 class="font-semibold text-text-strong">Storage</h3>
          <p>
            The strictly necessary local-storage entry <code>{{ consentKey }}</code> records only your accepted/rejected choice for up to six months.
            If accepted, Matomo may set first-party <code>_pk_id</code> and <code>_pk_ses</code> cookies; the configured visitor-cookie lifetime is up to 13 months and session cookies normally last 30 minutes.
          </p>
        </section>

        <section>
          <h3 class="font-semibold text-text-strong">Your choices and rights</h3>
          <p>
            Consent is optional and can be withdrawn here at any time without affecting the app. Withdrawal stops future analytics and requests deletion of Matomo cookies.
            You may request access, correction, deletion, restriction, or portability of personal data and object where applicable. You may also complain to the
            <a class="underline hover:text-text-strong" href="https://www.dsb.gv.at/" target="_blank" rel="noopener noreferrer">Austrian Data Protection Authority</a>.
          </p>
        </section>

        <p v-if="doNotTrack" class="rounded-md bg-surface-muted p-3 text-accent">
          Your browser sends a Do Not Track signal. Analytics remains disabled regardless of the saved choice.
        </p>
      </div>
    </template>

    <template #footer>
      <button type="button" class="consent-save-button" @click="saveChoices">
        Save privacy settings
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import { computed, ref } from 'vue'
import BaseModal from './BaseModal.vue'
import ConsentSettings from './ConsentSettings.vue'
import {
  ANALYTICS_CONSENT_KEY,
  disableAnalytics,
  enableAnalytics,
  initializeAnalyticsConsent,
  isDoNotTrackEnabled,
  writeAnalyticsConsent,
} from '../utils/analyticsConsent.js'

const doNotTrack = isDoNotTrackEnabled()
const initialChoice = initializeAnalyticsConsent()
const consentChoice = ref(initialChoice)
const analyticsEnabled = ref(initialChoice === 'accepted' && !doNotTrack)
const isDetailsOpen = ref(false)
const consentKey = ANALYTICS_CONSENT_KEY
const showBanner = computed(() => consentChoice.value === null)
const statusText = computed(() => {
  if (doNotTrack) return 'Analytics disabled because Do Not Track is enabled.'
  if (consentChoice.value === 'accepted') return 'Optional analytics accepted.'
  if (consentChoice.value === 'rejected') return 'Optional analytics rejected.'
  return 'No choice saved; analytics is disabled.'
})

const saveChoices = () => {
  const choice = analyticsEnabled.value && !doNotTrack ? 'accepted' : 'rejected'

  if (choice === consentChoice.value) {
    isDetailsOpen.value = false
    return
  }

  writeAnalyticsConsent(choice)
  consentChoice.value = choice

  if (choice === 'accepted' && !doNotTrack) {
    enableAnalytics()
  } else {
    disableAnalytics()
  }

  isDetailsOpen.value = false
}
</script>
