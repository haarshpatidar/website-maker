# SiteForge — Figma-style Website Builder (open source, MIT)

A fully responsive **React + TypeScript + Tailwind CSS** app for visually designing
multi-page websites on a **freeform canvas** — drag, resize and position anything
anywhere, like Figma — then download the result as a runnable React project.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Features

- **Figma-style canvas** — every element is freely draggable and resizable
  (8 resize handles), with zoom (fit / − / +), pixel position & size inputs,
  z-order (bring forward / send to back), arrow-key nudging (Shift = 10px),
  Ctrl+D duplicate, and double-click in-place text editing.
- **Primitive elements** — heading, text, link, button, image, rectangle,
  ellipse, video embed, list, line. No locked prefabs: you compose your own
  navbars, heroes, cards… out of primitives.
- **Section templates** — Aurora hero & Glass features (futuristic, animated),
  plus Navbar, Hero, Features, Gallery, Call-to-action, Contact, Footer.
  Stamping one just places ordinary elements you can edit, move or delete
  individually.
- **Effects & animation on every element** — entrance animations (fade, rise,
  zoom, blur-in, 3D flip…) with duration / delay / easing (incl. spring),
  looping animations (float, pulse, spin, sway), hover effects (lift, grow,
  glow, tilt), rotation, blur and neon glow. They run on the canvas, in
  preview and in the exported site.
- **Gradients & glassmorphism** — linear / radial gradient fills on shapes and
  buttons, gradient text, frosted-glass backdrop blur, per-element opacity,
  letter spacing.
- **Link / redirect on anything** — any element (text, image, shape, button…)
  can link to another page of your site or to an external URL / mailto.
- **Multi-page** — add / rename / delete pages, each with its own canvas size
  and background (solid or gradient).
- **Image upload** — upload from your computer or paste a URL.
- **Live preview** — desktop / tablet / mobile, with working page navigation.
  Smaller screens see the design scaled proportionally, same as the export.
- **Undo / redo + autosave** — Ctrl+Z / Ctrl+Shift+Z; the project persists in
  localStorage.
- **Download React source code** — exports a complete standalone React + Vite +
  react-router project (MIT licensed) as a ZIP. Uploaded images become real
  asset files; each page is its own component. Recipients just run
  `npm install && npm run dev`.

## Code map

| File | Purpose |
| --- | --- |
| `src/types.ts` | Data model (project → pages → elements with x/y/w/h frames) |
| `src/componentDefs.ts` | Palette presets, property schemas, section templates |
| `src/effects.ts` | Effects engine: animations, hover, gradients, glass, glow (shared by canvas, preview and export) |
| `src/RenderElement.tsx` | Renders element content (canvas + preview share it) |
| `src/store.tsx` | Builder state: actions, undo/redo, autosave |
| `src/components/Canvas.tsx` | Freeform canvas: drag, resize, zoom, inline editing |
| `src/components/` | Toolbar, pages bar, palette, properties panel, preview |
| `src/export/generateProject.ts` | Generates the downloadable React project |
| `scripts/test-export.ts` | Node smoke test: writes a generated project to `/tmp` so it can be built |

## License

MIT — see [LICENSE](LICENSE). The exported websites are MIT licensed too and
belong entirely to their creators.
