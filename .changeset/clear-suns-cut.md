---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Replace `AlertDialog` from `@mystudio/ui/alert-dialog` with `<Dialog variant="alert">` from `@mystudio/ui/dialog`. Use `DialogTrigger`, `DialogContent` and `DialogContentProps`. Omit the old `size="default"` or use `size="md"`. Small alerts still use `size="sm"`.

Pass buttons in the `actions` prop of `DialogContent`. Use `DialogCancel` for Cancel and `DialogClose` for confirmation. Cancel gets initial focus and outside clicks leave the alert open.

The shared UI guide now documents the alert variant.
