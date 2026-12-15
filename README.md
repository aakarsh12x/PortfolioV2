# Aakarsh Singh’s portfolio

A Next.js portfolio with a day and night mountain view, an interactive map of five roles, a skills section with examples of AI engineering work, illustrated projects, a cabin workspace by the window and a separate ASCII garden. It exports to a static site.

## Run locally

Use Node.js 24 or newer with npm. From the repository root run the following commands.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Open [the garden](http://localhost:3000/garden) to plant flowers. Audio starts only when a visitor turns it on. Both pages respect reduced motion.

## Edit the portfolio

- Update roles, contact links and skills in `src/content/site.ts`. The Skills section and structured data share the same examples and tools. A role’s `point` gives its horizontal and vertical position on the map as percentages.
- Update project copy, technology lists and links in `src/content/projects.ts`. The illustrations live in `src/components/ProjectArt.tsx`.
- Edit the introduction in `src/components/Hero.tsx` and the biography in `src/components/AboutSection.tsx`.
- The home page and garden routes live under `src/app/`. Shared type and color settings are in `src/app/globals.css`, with layout rules in the component CSS modules.
- The garden uses the canvas engine in `src/engine/`. The forest soundscape uses the Web Audio API in `src/components/woodland.ts`.
- [Artwork notes](./ARTWORK.md) document the landscape assets and generation prompts.
- The switches in the header and footer share one lighting setting through `src/components/TimeOfDay.tsx`. The morning view is the default.
- `usePixelStage` pauses the canvas animations in `SkyLife`, `Meadow` and `Desk` outside the viewport. It draws one still frame when reduced motion is enabled.

## Check a release

```sh
npm run lint
npx tsc --noEmit
npm run build
```

The production build goes to `out/`. Serve that directory at the site root with extensionless HTML paths enabled for direct navigation to `/garden`. The top-level `index.html`, `script.js` and `styles.css` belong to the previous static version.
