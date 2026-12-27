---
"@mystudio/ui": major
---

Button now supports seven variants with medium-weight labels. Replace `subtle` with `outline` (including on BillingAction), and `neutral` or `text` with `ghost`. Replace `variant="unstyled"` with the `unstyled` flag on Button. Icon sizes default to ghost and use the new `primary-lighter` tint only on hover.

Link buttons and the Link component share Paper’s fading accent as their underline. Button no longer accepts `appearance` or exports `ButtonAppearance`. Primary includes Signature shading and outline keeps its frosted border. Primary, secondary and outline change color on hover without requiring a motion preset. Remove Classic and Signature overrides, use `variant="glass"` for Glass, `effect="aurora"` for Aurora and `borderEffect="luminous"` for Luminous.

Button’s `variant="glass"` and Card’s `type="glass"` share a translucent tint, a lit rim and a saturated backdrop blur. Use them over detailed images or gradients. In Chromium the lens follows each button or card as it resizes and bends the backdrop along the rounded edge.

Button, Background and Card share four decorative borders. Replace `borderEffect="reflective"` with `borderEffect="gradient"` and `borderEffect="shimmer"` with `borderEffect="beam"`. Shine sweeps once and Luminous adds a rotating glow. Button still supports `effect="shimmer"` across its face. These borders stay visible with reduced motion.

The desktop editor sidebar stops at the bottom of the workspace so it cannot cover actions below the editor.
