# Shared UI token cases

Run each request independently. Label a walkthrough **reviewed only**.

| Request | Expected | Failure |
| --- | --- | --- |
| Change the shared fast transition duration. I saw it in the motion constants | Checks the manifest and edits `motion.tokens.json`. Regenerates, checks CSS and TypeScript, verifies reduced motion and saved easing choices | Changes a generated constant or adds a second timing list |
| The Studio export includes this semantic color. Can I change its JSON? | Checks the exact authored layer and scope first. Follows the CSS owner when no layer matches | Assumes every exported property is JSON-owned |
| Use a denser layout only in my app preview | Uses the existing scoped theme through `using-mystudio-ui` | Changes shared density defaults |
