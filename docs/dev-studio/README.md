# MyStudio guides

## When to read

Use this index for Studio features. For setup see [the repository README](../../README.md), for route ownership see [MyDevPortfolio and Studio](../reference/mydevportfolio.md), and for acceptance steps see the [manual testing index](../testing/manual-testing.md#contents).

| Folder | What belongs here |
| --- | --- |
| [Accounts](#accounts-and-editing) | Sign-in, profile import, private workspaces and ownership |
| [Editor](#sections-and-cv) | Page building, templates, CVs and publication |
| [AI](#ai-composer-and-design) | Provider configuration, knowledge boundaries and proposals |
| [Billing](#premium-billing-and-assistants) | Entitlements, sandbox subscriptions and pricing |
| [Integrations](#integrations) | Studio connections to external services |

## Accounts and editing

- [Google login](accounts/google-login.md) and [optional profile import](accounts/google-profile-import.md) use separate permissions.
- [Personal workspaces](accounts/multiuser-cvs.md) and [managed portfolios](accounts/managed-portfolios.md) explain who can read, edit and transfer a portfolio.
- [Editor workflow](editor/editor-workflow.md) covers onboarding, recovery and change review. [Publication](editor/publication.md) covers snapshots, scheduling, visibility and redirects.

## Sections and CV

- [Simple editor](editor/simple-editor.md) explains the trial and autosave. For the builder itself see [PageForge ownership](../../packages/pageforge/README.md#where-to-make-changes), [Page Builder layouts](../../packages/pageforge/README.md#arrange-sections-in-page-builder) and the [full-width hero](../../packages/pageforge/README.md#build-a-full-width-hero).
- [Section system](editor/section-system.md) covers the portfolio model, rendering, ordering and gallery behavior. [Section templates](editor/section-templates.md) covers private templates and imports.
- [CV import](editor/cv-import.md) extracts reviewable data. [Private CV versions](editor/private-cv-versions.md) covers saving and job tailoring.

## AI composer and design

- [AI page composer](ai/ai-page-composer.md) covers site proposals, fact checks, costs and the comparison runner. Use the [design guide](ai/design-guide.md) to review recipes.
- [Assistant configuration](ai/assistant-configuration.md) explains provider selection and streaming. Check [portfolio knowledge](ai/portfolio-ai-foundation.md) before changing what a model receives.
- [Private AI editor](ai/private-ai-editor.md) covers owner proposals, writing and feedback. [Visitor chat](ai/premium-portfolio-chat.md) covers published sources and access.

## Premium, billing, and assistants

- [Premium access](billing/premium-access.md) covers account status, assignment and attempt accounting.
- [Stripe billing](billing/stripe-billing.md) covers checkout, the portal and webhook handling. [Pricing and demo setup](billing/pricing-and-demo.md) covers test accounts and grants.

## Integrations

- [Studio fitness reminders](integrations/fitness-reminders.md) covers device registration, Web Push and scheduled delivery.

## Maintaining the guides

Keep current behavior and reproducible checks next to the code. Record product choices, prompt trials, demo walkthroughs and dated benchmarks in the [MyStudio planning notes](https://app.notion.com/p/44531f7bdb5681ae968fe3d8ede38157). Use the owning roadmap task for acceptance results. Keep sensitive security evidence private.
