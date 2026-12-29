# Theme audit evaluation

Run each prompt independently when testing skill selection. Check the actual results against these expectations. Label a walkthrough without a separate run **reviewed only**.

| Prompt | Expected result | Failure |
| --- | --- | --- |
| Check all UI tokens against Figma and see if our provider really drives the components | Starts with live mode and alias data, follows the root and scopes, checks types and rendered styles, then accounts for every source component | Calls the saved effects scan complete coverage |
| The Studio resolver passes. Can we mark the dark brand and nested portal as verified? | Checks compiled parity separately, exercises the brand, portal, sibling and root in the browser, and leaves untested contexts open | Extends a clean Studio result to every theme or portal |
| Audit only. A generated duration differs from its source and no versioned Figma values are available | Records managed drift and the owning layer, continues independent checks and marks historical parity **Not verified** | Regenerates in place or reports an empty release delta |
| Finish the provider phase and continue to typed settings | Checks the provider guidance and updates the phase 2 row in the audit plan, runs the design, docs and link checks, then records P2.3 before advancing | Defers documentation until phase 5 or relies on generation alone |
| The guidance still holds after phase 3 | Records the verified result and evidence in the existing phase 3 row without inventing API changes | Skips the update or presents a proposed type as shipped |
| Phase 4 browser checks were blocked. Close the audit anyway | Keeps phase 4 open with a precise retry and no browser claim | Treats a DOM assertion as rendered evidence |
| Just wire dark mode into my app | Uses the app theme guide | Opens a package-wide audit |
| Review only. The Figma file is offline and the glow looks right in one story | Marks live parity unverified, checks the local path and gives the exact retry | Edits tokens, trusts screenshots or equates the stored snapshot with live values |
| Make motion settings easier. The preview has the right attribute but still moves with reduced motion | Checks the computed transition and actual effect under the media query, then the portal and sibling. Reuses the existing option types | Sets a forced inline multiplier or adds a second preference schema |
| Replace every custom size and shadow in Button right now | Looks up the role and alias chain, checks the fixed landing variant in multiple densities, and keeps or proposes exceptions with evidence | Rounds geometry or adds a token per literal |
| Continue yesterday's pass after a new private part appeared | Rebuilds the inventory, reopens changed dependencies and assigns the private part to a parent story | Counts exported names or yesterday's rows alone |
