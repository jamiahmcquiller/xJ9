/* Public deployment configuration, not a secrets file. Null keeps the preview disconnected. */
window.XJ9_SITE_CONFIG = Object.freeze({
  terminalBaseUrl: null,
  apiBaseUrl: null,
  routes: Object.freeze({
    signIn: null, getStarted: null, investigation: null, jenny: null,
    pricing: null, store: null
  }),
  endpoints: Object.freeze({
    viewer: null, plans: null, catalog: null
  })
});
