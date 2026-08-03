---
name: Tap control layering
description: Touch handling rule for full-screen React Native tap surfaces with overlay controls.
---

Full-screen tap surfaces should be separate from header controls, with the controls rendered in a higher touch layer and the container using `pointerEvents="box-none"` so child buttons remain interactive.

**Why:** A parent full-screen Pressable or an unprioritized sibling can intercept touches intended for small header controls, making buttons appear visually present but unresponsive.

**How to apply:** Keep interactive header controls outside the tap Pressable, give their layer explicit z-order/elevation, and wire critical actions directly to their handler.