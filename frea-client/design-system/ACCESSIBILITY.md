# Accessibility Guide

This guide covers accessibility best practices and implementation details for the Frea Design System.

## 🎯 Core Principles

- **Perceivable**: Information must be presentable to users in ways they can perceive
- **Operable**: User interface components and navigation must be operable
- **Understandable**: Information and operation of user interface must be understandable
- **Robust**: Content must be robust enough to be interpreted by a wide variety of user agents

## ♿ Keyboard Navigation

### Tab Order
- Ensure logical tab order through all interactive elements
- Use `tabindex` sparingly and only when necessary
- Test navigation with keyboard only

### Keyboard Shortcuts
- **Cmd+K (Mac) / Ctrl+K (Windows)**: Open command palette
- **Escape**: Close modals, dropdowns, and command palette
- **Enter**: Activate buttons and select options
- **Arrow keys**: Navigate through lists and options
- **Space**: Toggle checkboxes and radio buttons

### Focus Management
```css
/* Focus indicators */
:focus-visible {
  outline: 2px solid var(--color-brand-primary);
  outline-offset: 2px;
}

/* Skip links */
.skip-link {
  position: absolute;
  top: -40px;
  left: 6px;
  background: var(--color-brand-primary);
  color: var(--color-brand-primary-on);
  padding: 8px;
  text-decoration: none;
  border-radius: 4px;
  z-index: 1000;
}

.skip-link:focus {
  top: 6px;
}
```

## 🖱️ Mouse and Touch

### Touch Targets
- Minimum touch target size: **44px × 44px**
- Adequate spacing between interactive elements
- Support for both touch and mouse interactions

### Hover States
```css
/* Hover effects */
.interactive-element:hover {
  background-color: var(--color-surface-subtle);
  transform: translateY(-1px);
  transition: all 0.2s ease;
}

/* Touch device hover handling */
@media (hover: none) {
  .interactive-element:hover {
    background-color: transparent;
    transform: none;
  }
}
```

### Gesture Support
- **Swipe right**: Navigate back (mobile)
- **Pull down**: Refresh content (mobile)
- **Pinch**: Zoom in/out (maps)
- **Long press**: Context menus (mobile)

## 🎨 Visual Design

### Color Contrast
- **Normal text**: Minimum 4.5:1 contrast ratio
- **Large text**: Minimum 3:1 contrast ratio
- **UI components**: Minimum 3:1 contrast ratio

### Color Independence
- Never rely solely on color to convey information
- Use icons, patterns, or text labels as additional indicators
- Test with color blindness simulators

### Focus Indicators
```css
/* High contrast focus indicators */
.focus-visible {
  outline: 3px solid var(--color-brand-primary);
  outline-offset: 2px;
  box-shadow: 0 0 0 1px var(--color-surface-base);
}

/* Alternative focus styles */
.focus-visible {
  border: 2px solid var(--color-brand-primary);
  background-color: var(--color-brand-primary);
  color: var(--color-brand-primary-on);
}
```

## 📱 Mobile Accessibility

### Responsive Design
- **Mobile-first approach**: Design for mobile, enhance for desktop
- **Touch-friendly**: Adequate spacing and touch targets
- **Orientation support**: Handle both portrait and landscape

### Mobile Navigation
```tsx
// Mobile-friendly navigation
<div className="mobile-nav">
  <button 
    className="nav-item"
    aria-label="Navigate to settings"
    onClick={handleNavigation}
  >
    <SettingsIcon />
    <span className="sr-only">Settings</span>
  </button>
</div>
```

### Mobile Gestures
- Implement standard mobile gestures
- Provide alternative navigation methods
- Test with screen readers on mobile devices

## 🗣️ Screen Reader Support

### Semantic HTML
```tsx
// Use proper semantic elements
<main role="main" aria-label="Chat conversation">
  <section aria-label="Message history">
    {messages.map(message => (
      <article key={message.id} aria-label={`Message from ${message.role}`}>
        <header>
          <span className="sr-only">{message.role}</span>
          <time dateTime={message.timestamp.toISOString()}>
            {formatTime(message.timestamp)}
          </time>
        </header>
        <p>{message.content}</p>
      </article>
    ))}
  </section>
</main>
```

### ARIA Labels
```tsx
// Descriptive ARIA labels
<button
  aria-label="Send message"
  aria-describedby="send-button-help"
  onClick={handleSend}
>
  <SendIcon />
</button>
<div id="send-button-help" className="sr-only">
  Click to send your message to the assistant
</div>
```

### Live Regions
```tsx
// Announce dynamic content changes
<div 
  aria-live="polite" 
  aria-atomic="true"
  className="sr-only"
>
  {announcement}
</div>
```

## 🔍 Testing and Validation

### Automated Testing
- **axe-core**: Automated accessibility testing
- **Lighthouse**: Performance and accessibility audits
- **ESLint**: Code quality and accessibility rules

### Manual Testing
- **Keyboard navigation**: Test all interactive elements
- **Screen readers**: Test with NVDA, JAWS, VoiceOver
- **Color contrast**: Use browser dev tools
- **Mobile testing**: Test on various devices and orientations

### Testing Checklist
- [ ] All interactive elements are keyboard accessible
- [ ] Focus indicators are visible and clear
- [ ] Color contrast meets WCAG guidelines
- [ ] Screen reader announcements work correctly
- [ ] Touch targets are appropriately sized
- [ ] Gestures have alternative navigation methods
- [ ] Content is readable at different zoom levels

## 🛠️ Implementation Examples

### Accessible Button
```tsx
interface AccessibleButtonProps {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  ariaLabel?: string;
  ariaDescribedBy?: string;
}

export function AccessibleButton({
  children,
  onClick,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
  ariaLabel,
  ariaDescribedBy
}: AccessibleButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-busy={loading}
      className={cn(
        'btn',
        `btn-${variant}`,
        `btn-${size}`,
        loading && 'btn-loading'
      )}
    >
      {loading ? (
        <span className="sr-only">Loading...</span>
      ) : (
        children
      )}
    </button>
  );
}
```

### Accessible Form Field
```tsx
interface AccessibleFormFieldProps {
  label: string;
  id: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  children: ReactNode;
}

export function AccessibleFormField({
  label,
  id,
  required = false,
  error,
  helpText,
  children
}: AccessibleFormFieldProps) {
  return (
    <div className="form-group">
      <label 
        htmlFor={id} 
        className={cn('form-label', required && 'required')}
      >
        {label}
        {required && <span className="sr-only">(required)</span>}
      </label>
      
      {children}
      
      {helpText && (
        <div id={`${id}-help`} className="form-help">
          {helpText}
        </div>
      )}
      
      {error && (
        <div 
          id={`${id}-error`} 
          className="form-error"
          role="alert"
          aria-live="polite"
        >
          {error}
        </div>
      )}
    </div>
  );
}
```

## 📚 Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [Web Accessibility Initiative](https://www.w3.org/WAI/)
- [axe-core Documentation](https://github.com/dequelabs/axe-core)
- [Lighthouse Accessibility](https://developers.google.com/web/tools/lighthouse)

## 🎯 Next Steps

1. **Audit current components** for accessibility issues
2. **Implement keyboard navigation** for all interactive elements
3. **Add ARIA labels** and descriptions
4. **Test with screen readers** and assistive technologies
5. **Create accessibility testing** in your CI/CD pipeline
6. **Train team members** on accessibility best practices

Remember: Accessibility is not a feature—it's a fundamental requirement for inclusive design.
