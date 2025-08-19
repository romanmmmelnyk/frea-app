# Frea Design System

A modern, clean design system with excellent color tokens, typography, and component patterns. This system provides a professional look that's perfect for SaaS applications, dashboards, and modern web apps.

## 🎨 What Makes This Design System Special

- **Semantic color naming** - Colors are named by their purpose, not appearance
- **Consistent spacing** - Uses a logical scale that creates visual harmony
- **Accessible contrast** - Colors are carefully chosen for readability
- **Modern aesthetics** - Clean lines, subtle shadows, and smooth transitions
- **Flexible components** - Easy to adapt for different use cases

## 📁 What's Included

```
design-system/
├── README.md                 # This file
├── tokens.css               # CSS custom properties (variables)
├── components/              # Reusable component examples
│   ├── buttons.css         # Button variants and styles
│   ├── forms.css           # Form input styles
│   ├── cards.css           # Card and container styles
│   └── layout.css          # Layout utilities and spacing
├── examples/                # Example implementations
│   ├── settings-page.html  # Settings page example
│   ├── billing-page.html   # Billing page example
│   └── dashboard.html      # Dashboard layout example
└── assets/                  # Icons and visual assets
    └── icons.md            # Icon recommendations and usage
```

## 🚀 Quick Start

1. Copy the `tokens.css` file to your project
2. Import it in your main CSS file: `@import './tokens.css';`
3. Use the CSS variables in your components
4. Copy any component styles you need from the `components/` folder

## 🎯 Color System

### Primary Colors
- `--color-brand-primary`: Main brand color (#4F56E5)
- `--color-brand-primary-hover`: Hover state (#434BD4)
- `--color-brand-primary-on`: Text on primary (#FFFFFF)

### Surface Colors
- `--color-surface-base`: Main background (#FFFFFF)
- `--color-surface-subtle`: Subtle backgrounds (#F7F7FB)
- `--color-surface-elevated`: Elevated surfaces (#FFFFFF)
- `--color-surface-divider`: Borders and dividers

### Text Colors
- `--color-text-high`: Primary text (#0F172A)
- `--color-text-med`: Secondary text (72% opacity)
- `--color-text-muted`: Muted text (56% opacity)

### State Colors
- `--color-state-success`: Success states (#22C55E)
- `--color-state-warning`: Warning states (#F59E0B)
- `--color-state-danger`: Error states (#EF4444)
- `--color-state-info`: Info states (#3B82F6)

## 📏 Spacing & Layout

The system uses consistent spacing that creates visual rhythm:
- Small gaps: 8px, 12px
- Medium gaps: 16px, 20px
- Large gaps: 24px, 32px
- Container padding: 6px, 8px, 16px, 24px

## 🔧 Component Patterns

### Buttons
- Primary: Brand color with hover states
- Secondary: Outline style with subtle backgrounds
- Ghost: Minimal styling for navigation
- Consistent sizing: sm, default, lg

### Cards
- Subtle borders with `--color-surface-divider`
- Rounded corners using `--radius-*` variables
- Proper padding and spacing
- Hover effects with subtle shadows

### Forms
- Clean input styling with focus states
- Consistent label positioning
- Proper spacing between form elements
- Accessible focus indicators

## 💡 Best Practices

1. **Always use CSS variables** - Never hardcode colors or values
2. **Maintain consistency** - Use the same spacing patterns throughout
3. **Think semantically** - Use colors for their purpose, not just appearance
4. **Test accessibility** - Ensure sufficient contrast ratios
5. **Keep it simple** - Don't overcomplicate the design

## 🔄 Migration Tips

When moving this system to a new project:

1. **Update color values** if your brand colors are different
2. **Adjust spacing** if you need different scale
3. **Customize shadows** based on your design preferences
4. **Test in your context** - colors may look different in your app

## 📱 Responsive Considerations

The system is designed to work across all screen sizes:
- Mobile-first approach
- Flexible grid systems
- Consistent spacing at all breakpoints
- Touch-friendly interactive elements

## 🎨 Customization

Feel free to:
- Adjust color values to match your brand
- Modify spacing scales for your needs
- Add new component patterns
- Extend the token system

## 📚 Resources

- **CSS Custom Properties**: Modern browser support
- **Design Tokens**: Industry standard approach
- **Component Architecture**: Reusable and maintainable
- **Accessibility**: WCAG compliant color choices

---

**Happy designing! 🎉**

This design system is designed to make your projects look professional and polished with minimal effort.
