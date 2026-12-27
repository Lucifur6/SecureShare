/**
 * Application Configuration for SecureShare Frontend.
 */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/**
 * Local UI-development auto-login. Vite's DEV flag is always false in a
 * production build, so this can never activate on a deployed site.
 */
export const DEV_AUTH_BYPASS: boolean =
  import.meta.env.DEV && import.meta.env.VITE_DEV_AUTH_BYPASS === 'true';

export const DEV_BYPASS_SUSPENDED_KEY = 'secureshare_dev_bypass_suspended';

