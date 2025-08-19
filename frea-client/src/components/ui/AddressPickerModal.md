# AddressPickerModal

A full-screen modal component designed for address picking functionality with glass background and portal rendering.

## Features

- **Full-screen modal** that overlays the entire application
- **Glass background** with frost effect (rgba(255,255,255,0.72))
- **Portal rendering** ensures the modal appears above all other content
- **Close button** positioned in the top-right corner
- **Multiple close methods**: X button, Escape key, backdrop click
- **Body scroll prevention** when modal is open
- **Responsive design** that works on all screen sizes

## Design Specifications

Based on `design.json` components.addressPicker.modal:

- **Radius**: `xl` (12px)
- **Padding**: `xl` (24px)
- **Background**: Glass effect with frost.bg
- **Border**: frost.border
- **Backdrop**: rgba(15,23,42,0.35) with 14px blur
- **Full-screen**: true

## Usage

```tsx
import { AddressPickerModal } from '@/components/ui/AddressPickerModal';

function MyComponent() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsModalOpen(true)}>
        Open Address Picker
      </button>

      <AddressPickerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
      >
        {/* Your address picker content goes here */}
        <div>Address picker content</div>
      </AddressPickerModal>
    </div>
  );
}
```

## Props

```typescript
interface AddressPickerModalProps {
  isOpen: boolean;           // Controls modal visibility
  onClose: () => void;       // Callback when modal should close
  children?: React.ReactNode; // Content to render inside modal
  className?: string;         // Additional CSS classes
}
```

## Accessibility

- **Keyboard support**: Escape key closes the modal
- **Focus management**: Prevents body scroll when open
- **ARIA labels**: Close button has proper aria-label
- **Screen reader friendly**: Proper semantic structure

## Styling

The modal uses the design system tokens:

- **Colors**: Matches the FREA Light Soft UI theme
- **Spacing**: Uses the defined spacing scale (xl = 24px)
- **Border radius**: Follows the xl specification (12px)
- **Shadows**: Subtle shadow for depth
- **Transitions**: Smooth animations for open/close

## Close Behavior

The modal can be closed in three ways:

1. **Close button**: Click the X button in the top-right
2. **Escape key**: Press the Escape key on the keyboard
3. **Backdrop click**: Click outside the modal content area

## Portal Rendering

The modal renders in a portal (document.body) to ensure it appears above all other content, regardless of z-index stacking context. This is essential for full-screen modals that need to overlay everything.

## Content Area

The content area is currently empty and ready for your address picker implementation. You can pass any React components as children to customize the modal content.

## Example with Custom Content

```tsx
<AddressPickerModal isOpen={isOpen} onClose={onClose}>
  <div className="w-full h-full flex flex-col">
    <h2 className="text-2xl font-bold mb-4">Select Address</h2>
    
    {/* Your address picker UI components */}
    <div className="flex-1">
      {/* Map, search, address list, etc. */}
    </div>
    
    <div className="flex gap-3">
      <button onClick={onClose}>Cancel</button>
      <button>Confirm Address</button>
    </div>
  </div>
</AddressPickerModal>
```
