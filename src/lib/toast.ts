// @ts-nocheck: ignore

import { toast } from '@zerodevx/svelte-toast'

export const success = (m) =>
  toast.push(m, {
    theme: {
      '--toastBackground': 'var(--color-success)',
      '--toastColor': 'var(--color-success-content)',
      '--toastBarBackground': 'var(--color-success-content)'
    }
  })

export const error = (m) =>
  toast.push(m, {
    theme: {
      '--toastBackground': 'var(--color-error)',
      '--toastColor': 'var(--color-error-content)',
      '--toastBarBackground': 'var(--color-error-content)'
    }
  })

export const info = (m) =>
  toast.push(m, {
    theme: {
      '--toastBackground': 'var(--color-info)',
      '--toastColor': 'var(--color-info-content)',
      '--toastBarBackground': 'var(--color-info-content)'
    }
  })
