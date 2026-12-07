# Public website → Defense Terminal
The public site is static GitHub Pages. Defense Terminal owns authentication, account creation, investigation execution, Jenny messages and checkout. Keep those processes out of this repository. The website remains a truthful, useful preview when configuration is empty.

## Configuration
Edit the deployed `site.config.js`. It is public and must contain URLs and relative paths only, never passwords, private keys, bearer tokens or API secrets.

- `terminalBaseUrl`: absolute HTTPS base for the separate application. Relative routes are configured independently for `signIn`, `getStarted`, `investigation`, `jenny`, `pricing`, and `store`. Null disables a route, leaving the preview link or hiding a Terminal-only link. The base may include a path prefix; route values are path segments beneath it (no leading slash, query, fragment, dot segments or absolute URL).
- `apiBaseUrl`: absolute HTTPS base for the future read-only client. Individual `endpoints.viewer`, `endpoints.plans`, and `endpoints.catalog` are optional. An unconfigured call returns `unconfigured` without making a request.
- `window.XJ9_PUBLIC_SERVICES.read(key)` returns `{status:'ok',data}`, or `signed-out`, `forbidden`, `unavailable` or `unconfigured`. It issues credentialed JSON GETs only, with no redirect, caching, or automated polling. No public page makes these calls automatically or renders unvalidated response data. Define and validate the final response schemas with the Terminal team before binding these reads to UI.

If Pages and the API are different origins, allow only the actual website origin in CORS, with credentials only when the backend explicitly intends it. Cookie/session behavior must be tested in Safari as well as Chromium. For third-party-cookie restrictions prefer a top-level Terminal handoff or a same-site custom domain arrangement; do not copy session credentials into URLs or browser storage. Any future authenticated writes require backend-owned authorization and CSRF protection. The public-site adapter intentionally does not implement writes.

## Interface contract
| Surface | Unconfigured behavior | Configured behavior |
| --- | --- | --- |
| Sign In / Get Started | Explains separation and opens the public preview | Navigates to the configured Terminal route; Terminal authenticates |
| Investigation | Locally recognizes IP/domain/URL/hash/CVE formats | Opens Terminal without transferring a target or starting an operation |
| Jenny | Original branded preview, no message sent | Opens the configured Jenny page; preview messages are not forwarded |
| Pricing / Store | Displays proposed information and truthful availability; no checkout | Opens the configured Terminal page without creating an order |
| Contact Sales | Says inquiries aren’t open; links to plans | No email or form is enabled without an approved channel |

The map uses Offline Theory’s published 24-hour aggregates, not per-attack telemetry. The site labels a snapshot delayed after 60 minutes or when the upstream status isn’t live, keeps the actual data timestamp, and shows no invented records. Existing source attribution remains clickable.

## Before turning on a backend route
1. Put the new URLs in config and retest all six handoffs. Do not enable a button until its Terminal page is ready for public traffic.
2. Confirm public Pages, Terminal and API origins, allowed credential mode, and session-expiry behavior with the application team.
3. Test both signed-out and permitted signed-in reads against a non-production account; verify 401/403 do not expose data.
4. Cache-bust the config URL in the public pages when enabling or changing a deployment so cached preview settings don’t persist.
5. Install the matching UI package from `design/` (see [design system guide](design/README.md)).

## Public Jenny concierge
`public-concierge.js` and the website drawer are the public experience. They answer supported topics using published xJ9 information and fixed internal links. Typing or submitting a question never sends its text; unknown prompts stay local. Pricing reads only the same-origin published pricing page. Get Started and Sign In are navigation, not registration or authentication inside the chat.

`site.config.js` has a separate, disabled-by-default `publicConcierge: {baseUrl, path}` option for a future **anonymous public copy service**. It accepts only a configured HTTPS origin and relative path. The client sends an anonymous GET with `?intent=` set to one of: product, systems, recon, scan, intel, shield, trace, watch, analyze, respond, repair, map, signup, signin, docs, resources, store, investigation, contact. The service returns `{"intent":"product","answer":"Public plain text"}` (420 characters at most, matching the requested intent). The client does not send cookies or a referrer, rejects redirects, ignores response links, and uses local published guidance if the service is unavailable. No user text, account identity, case IDs, customer data or security tools belong at this endpoint.

The authenticated **Jenny Operational Copilot** belongs to the separate Defense Terminal source package, with its own caseboard, config, per-tenant authorization, and read endpoints. It must never reuse the anonymous copy endpoint for private case information.
