# Frontend Architecture

## Stack
- Next.js App Router
- React
- TypeScript
- CSS custom properties and responsive CSS
- Lucide icons

## Structure
```text
src/
  app/
    layout.tsx
    page.tsx
    globals.css
    about/page.tsx                 # planned
    notices/page.tsx               # planned
    members/page.tsx               # planned
    movements/page.tsx             # planned
    gallery/page.tsx               # planned
    impact/page.tsx                # planned
    donation/page.tsx              # planned
    join-us/page.tsx               # planned
    contact/page.tsx               # planned
  components/
    layout/Header.tsx
    layout/Footer.tsx
    home/                          # extract homepage sections here as pages grow
    ui/
  data/                            # static demo data until backend is approved
  lib/
  types/
public/
  images/logo/
  images/hero/
  images/gallery/
  documents/
docs/
```

## Frontend conventions
- Server Components by default.
- Use Client Components only for interactive elements such as mobile navigation and forms.
- Keep content in data modules instead of embedding large data arrays in page components.
- Use semantic landmarks, accessible labels, keyboard-operable controls, and descriptive image alt text.
- Do not expose secret keys or payment credentials in browser code.
- Use local, approved organization photography in `public/images`; replace the CSS illustration placeholders with real assets after approval.

## Planned routes
`/`, `/about`, `/notices`, `/members`, `/movements`, `/gallery`, `/impact`, `/donation`, `/join-us`, `/contact`.

## Integration boundary
When backend is approved, add a typed API client under `src/lib/api/`. Components should consume typed service functions rather than directly calling endpoints throughout the UI.
