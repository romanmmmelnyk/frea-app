# accessibility

keyboard first, then the mouse stuff.

- tab through controls in order. don't sprinkle tabindex
- cmd/ctrl+k opens the command palette
- escape closes modals and the palette
- enter activates, arrows move in lists, space toggles
- focus ring is 2px `--color-brand-primary`, offset 2px
- touch targets around 44px
- don't use color alone for state

contrast i aimed for: 4.5:1 body text, 3:1 big text and controls.

skip link pattern if i add one:

```css
.skip-link {
  position: absolute;
  top: -40px;
  left: 6px;
}
.skip-link:focus {
  top: 6px;
}
```

forms need a label, and errors should be in the same place every time, not only a red border.
