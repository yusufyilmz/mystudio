---
"@mystudio/ui": major
---

Replace `variant="default"` with `variant="primary"` and `size="default"` with `size="md"`, or omit both props. Primary uses semibold text and retains its fill at reduced opacity when disabled.

Buttons and links now share `ButtonOptions`, including `effect` and the new `borderEffect`. Replace `motion` with `hoverEffect`, `ButtonMotion` with `ButtonHoverEffect`, and the `unstyled` flag with `variant="unstyled"`. Import `ButtonSize` and `ButtonVariant` from `@mystudio/ui/button`.

Replace `presentation="icon"` with `variant="neutral"` and a square size. Map `xs`, `sm`, the default size and `lg` to `icon-xs`, `icon-sm`, `icon-lg` and `icon-xl` respectively. Rename `size="icon"` to `size="icon-md"` for the same 32px square. Use `tooltip` on a button or link for a short hint on hover or focus. Square buttons and links use `tooltip` as their accessible name unless you provide `aria-label`. Supply at least one of the two.
