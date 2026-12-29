# Premium access foundation

The [billing page](../../../apps/devstudio/src/app/(studio-internal)/studio/billing/page.tsx) shows the current plan, profile assignment and separate usage totals. See [Stripe billing](stripe-billing.md) for sandbox synchronization and [pricing and demo setup](pricing-and-demo.md) for test grants.

Missing grants mean Free. Pro requires active/trialing status and a current start-inclusive, end-exclusive billing period. Limits are separate for portfolio_chat and studio_assistant. No prices, trials or paid grants are seeded. The verified Stripe webhook synchronizes subscription limits and periods. User metadata and portfolio JSON cannot grant Pro.

An account can assign one owned portfolio. Temporary managed portfolios are ineligible. RLS protects account reads and assignment writes. Clients cannot change entitlements/usage or execute the reservation RPC. A transferred portfolio loses access immediately because reservations recheck ownership. Public chat requires publication. Assignment changes do not reset account usage.

The SECURITY INVOKER reservation RPC is restricted to service_role and uses an empty search path. It locks the entitlement before counting indexed account/period/feature usage and inserting a request UUID. This serializes concurrent requests and period updates. Duplicate UUIDs deny another provider invocation. Failures and uncertain reservations count as attempts, because a timeout can still incur provider costs. Outcome recording is best effort and stores no prompts or answers. Period rollover retains history. This is attempt accounting, not token/currency billing or exactly-once provider execution.

The shared billing repository accepts a session client for summaries/assignment. Its separate usage adapter requires trusted server credentials. No privileged client is created here. Studio callers must authenticate ownership; public callers must resolve account/profile server-side and apply visitor/global abuse limits before reservation. The reusable runPremiumOperation wrapper invokes the provider only after reservation succeeds, never retries, and never refunds uncertain attempts automatically.

## Account actions

Use [readBillingSummaryAction and assignBillingProfileAction](../../../apps/devstudio/src/app/(studio-internal)/studio/billing/account-actions.ts). The assignment input contains `profileId` (or `null` to clear it) and `chatEnabled`. The [billing service](../../../apps/devstudio/src/lib/billing/server.ts) resolves identity on the server. The displayed summary cannot authorize a provider request.

## Premium account status

The subscription page shows active, Free, scheduled, expired, past due, canceled and inactive access; its period end date; assignment/publication; and separate private assistant and visitor chat usage with remaining attempts. Remaining counters clamp at zero. Removing an assignment still disables both premium assistants without resetting usage.

BillingRepository continues to read the confirmed account through its session client and RLS. entitlementSummary preserves the existing start-inclusive, end-exclusive access rule and adds an access explanation and period start. The private billing GET includes a coarse aiConfigured boolean. This checks configuration presence only; it does not verify credentials, call OpenAI/Redis/Stripe, test webhook delivery or report individual environment variable names/values.

The shared billing summary validator and premiumFeatureStatus provide display guidance for assignment, configuration, exhausted allowances, private portfolios and chat opt-in. Private editing does not require publication or visitor chat. The main portfolio's visitor chat retains its original behavior. The actual server authorization and atomic reservation remain authoritative for every paid operation. A readiness label does not reserve capacity or guarantee provider availability.

Refresh status reads the current profile and billing summary with no-store. It aborts an obsolete refresh and removes stale controls if a refresh fails. Status checks do not save, publish, change an assignment, create a Stripe customer/session or consume an AI attempt. Assignment and visitor opt-in remain explicit separate actions. The checkout return notice does not infer payment success from a query parameter; access still comes from confirmed entitlements and the signed webhook workflow.

## Safe billing errors

Checkout and portal responses use allowlisted codes for missing configuration, a busy account lease, an existing subscription, an absent Stripe customer, an expired session or unavailable storage/provider. The UI maps these codes to fixed messages and never displays raw upstream payloads. Unknown errors use a generic retry message. Redirects still require HTTPS on the exact Stripe checkout/portal hosts and now reject URL credentials or nondefault ports.

A temporary demo grant is not a Stripe subscription. Its owner can use its assigned AI allowance while the portal is unavailable until sandbox checkout creates a billing customer. Refreshing never converts a demo grant into a paid subscription. This step does not change subscription prices, webhook events, entitlements, quotas, database schema or the test-only payment boundary.

## Verification

Tests cover access period boundaries, inactive states, feature readiness, refresh/recovery, hidden raw errors, missing portal customers and safe redirects. Browser cases use fictional authenticated fixtures and intercepted billing responses; they verify separate usage, chat opt-in without publication, and checkout return without Pro activation. They do not prove actual Stripe transactions, Google OAuth, live provider responses or production configuration. See [sandbox billing](stripe-billing.md) and [the demo checklist](pricing-and-demo.md) for those operational checks.
