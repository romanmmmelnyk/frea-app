# AddressPickerModal

full screen dialog, rendered on `document.body` so it isn't stuck under some z-index.

closes with the x, escape, or a click on the backdrop. body scroll is locked while it's open.

```tsx
<AddressPickerModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
  {children}
</AddressPickerModal>
```

```ts
type AddressPickerModalProps = {
  isOpen: boolean
  onClose: () => void
  children?: React.ReactNode
  className?: string
}
```

padding and radius are the `xl` tokens (24px / 12px). backdrop is `rgba(15,23,42,0.35)` with a blur.
