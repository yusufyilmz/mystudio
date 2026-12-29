# Private AI portfolio editor

The AI assistant tab lets a confirmed owner request changes to their current portfolio draft. An active Pro subscription must be assigned to that portfolio, with a remaining studio assistant allowance. The billing page now supports assigning Pro independently of public visitor chat. Temporary managed portfolios are not supported by this owner assistant.

## Review workflow

1. Choose an initial portfolio layout, then open the AI assistant tab in your own editor.
2. Describe a change or provide facts for new career entries. Your current draft, including private content, is sent to OpenAI. Avoid storing secrets in the portfolio or request.
3. Review the proposed fields, reasons and before/after values. Missing facts can produce a clarification with no changes.
4. Select the changes you want and apply them to the draft. Related fields must be selected together when needed to preserve valid relationships.
5. Review the draft in the normal editor. Use Save changes when ready. Saving updates the private draft. Use [Review publication](../editor/publication.md) to change the public snapshot.

Discard proposal makes no draft changes. Undo AI changes restores the previous draft only while the applied result is still unchanged. The existing editor discard/revision controls remain available. Changing the draft or saved revision invalidates a pending proposal. A proposal generated before a concurrent saved update is rejected by the server.

## Writing and section feedback

In the editor AI assistant, choose general editing, selected writing or portfolio quality review. Writing supports the summary, one project description or one experience’s achievements, with tone and length choices. Only the selected text and its short identifying context go to the writing provider. The server reconstructs the change from the original draft, retaining other records, IDs and privacy flags. New or missing numeric facts and URLs are rejected. This guard cannot prove semantic factual accuracy: review names and claims before accepting.

Feedback identifies a section, issue, recommendation and whether more facts are needed. Supported edits use the existing individual selection, reject, apply and undo workflow. Navigating to a field does not apply a change. Apply updates the local draft; Save changes remains explicit. Existing ownership, revision, entitlement and reserved-attempt billing checks apply. Invalid or empty writing selections fail before reserving an attempt.

## Shared contracts and model

The domain contract lives in `@internal/types`. [PortfolioEditModel](../../../packages/assistant/src/studio/portfolio-edit/portfolio-edit-model.ts) uses the [bundled instructions](../../../packages/assistant/src/studio/portfolio-edit/studio-agent-prompt.ts) and the configured provider. Proposals replace allowlisted profile fields rather than arbitrary object paths, code or tools. Supported fields cover introduction, career collections, skills/languages, layout, theme, hero, section configuration and PDF preferences. Contact details, usernames, ownership, billing, CV URLs, onboarding flags and portfolio publication are outside the allowlist.

The model receives the owner's validated current draft and the shared profile schema as quoted data. Static instructions require preserving facts and IDs, asking for missing details, and avoiding moving private project facts into public fields. Instructions are safeguards, not proof of factual accuracy: the owner must review generated prose. Existing project public flags cannot change through a proposal and new projects must be private. No links are fetched and no external tools execute.

The structured response contains at most 12 unique fields with complete JSON field values, a reason per field and a summary. Runtime validation parses JSON values and validates the combined profile, including unique IDs, date relationships, project/experience references and section sequence. Applying a selected subset repeats complete validation without mutating the original. The existing save endpoint validates again. Invalid or incomplete provider output never applies partially.

The provider uses OPENAI_EDITOR_MODEL, default gpt-6-luna, with Responses structured output, store:false, no retries, a 45 second timeout and 12,000 output tokens. Input context is capped at 180,000 characters including the field schema. No history is stored server-side or sent from previous conversations. This is contextual prompting, not model fine-tuning. The assistant currently uses completed proposals rather than token streaming.

## Server boundaries and accounting

The [editor actions](../../../apps/devstudio/src/app/(studio)/[username]/edit/actions.ts) expose `assistantStatusAction` and `assistantProposeAction`. The [Studio assistant service](../../../apps/devstudio/src/lib/assistant/studio-assistant.ts) loads the signed-in workspace, validates the requested profile and revision, and checks configuration, assignment and remaining attempts. The server builds owner knowledge from the validated draft. The [operation wrapper](../../../apps/devstudio/src/lib/assistant/studio-operation.ts) handles usage accounting.

After generation the server rechecks ownership and reads the revision again. Reject a stale proposal even if it is valid JSON. Keep private context out of [visitor chat](premium-portfolio-chat.md). The assistant cannot grant access, publish a profile or save a draft.

## Configuration and verification

Follow [provider setup](assistant-configuration.md) and [account entitlements](../billing/premium-access.md). Use a fictional owner and a stubbed provider for tests. Cover the wrong account, a changed revision during generation, exhausted attempts, incomplete output and a proposed publication change. Test [owner review](../../testing/manual-testing.md#ai-review) separately from saving and publication.
