# design tokens

css variables in `tokens.css`. import that, don't hardcode hex in components.

```
design-system/
  tokens.css
  components/   buttons, forms, cards, layout
  examples/     settings, billing, dashboard html
```

## colors

- `--color-brand-primary` #4F56E5
- `--color-brand-primary-hover` #434BD4
- `--color-brand-primary-on` #FFFFFF
- `--color-surface-base` #FFFFFF
- `--color-surface-subtle` #F7F7FB
- `--color-surface-elevated` #FFFFFF
- `--color-text-high` #0F172A
- `--color-text-med` 72%
- `--color-text-muted` 56%
- `--color-state-success` #22C55E
- `--color-state-warning` #F59E0B
- `--color-state-danger` #EF4444
- `--color-state-info` #3B82F6

spacing i actually use: 8, 12, 16, 20, 24, 32. buttons are sm / default / lg.

if the brand color changes, change the variables, not every component.
