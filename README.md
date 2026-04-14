# Blog Prototype

Static blog prototype — component-based, scalable front-end architecture.

---

## Goals

- Build a maintainable, scalable blog UI from a clean baseline.
- Apply a strict **component-based approach**: each UI element lives in its own isolated file.
- Keep the **Components page** (`components.html`) as the single source of truth for all UI building blocks — a living sandbox.
- Use no frameworks or build tools at the start; the structure is framework-agnostic and can be migrated later.

---

## Pages

| File | Description |
|---|---|
| `index.html` | Index Blog — main listing page |
| `article.html` | Open Article Blog — single article view |
| `components.html` | UI Sandbox — showcase of all components |

---

## Project Structure

```
/
├── index.html               # Index Blog page
├── article.html             # Open Article page
├── components.html          # Components sandbox
├── README.md
│
├── assets/
│   ├── fonts/               # Custom typefaces (@font-face sources)
│   ├── icons/               # SVG icons
│   └── images/              # Static images
│
├── styles/
│   ├── base/
│   │   ├── variables.css    # Design tokens (colors, spacing, type, z-index…)
│   │   ├── reset.css        # Modern CSS reset
│   │   └── typography.css   # @font-face + global type rules
│   ├── layout/
│   │   └── grid.css         # Container + responsive grid helpers
│   ├── components/          # One .css file per component
│   ├── pages/
│   │   ├── index.css        # Page-specific styles for index.html
│   │   ├── article.css      # Page-specific styles for article.html
│   │   └── components.css   # Layout chrome for components.html
│   └── main.css             # Global import manifest (base → layout → components)
│
└── scripts/
    ├── components/          # One .js module per interactive component
    └── main.js              # Entry point — imports & initialises components
```

---

## Breakpoints

Mobile-first. Base styles apply from 0 and are progressively enhanced.

| Token | Value | Target |
|---|---|---|
| `--bp-xs` | `375px` | Mobile |
| `--bp-md` | `1024px` | Tablet / Small desktop |
| `--bp-lg` | `1440px` | Desktop |
| `--bp-xl` | `1920px` | Wide desktop |

---

## Principles

### Component-based
Every UI element is a self-contained component with its own HTML pattern, CSS file in `styles/components/`, and (if interactive) JS module in `scripts/components/`. Components have no knowledge of the page they appear on.

### Single source of truth for tokens
All design decisions (color, spacing, type scale, radius, z-index, transitions) are defined once in `styles/base/variables.css` as CSS custom properties and referenced everywhere else.

### Page styles are overrides only
`styles/pages/*.css` files contain only layout composition and page-specific adjustments. No component logic belongs there.

### Components page is always up to date
Every new component must be added to `components.html` with a matching sidebar navigation link. The page acts as a visual inventory and regression check for the entire UI.

### Scalability
- Adding a component = create `styles/components/name.css` + `scripts/components/name.js` + import both + add section to `components.html`.
- Adding a page = create `page.html` + `styles/pages/page.css` + link both.
- Migrating to a framework: the component boundaries and token system are already in place.
