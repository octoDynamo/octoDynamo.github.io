# Mahdi's corner shop

A portfolio as a pixel-art shop. Projects stand on the shelves, the vending machine sells soft skills and hobbies, an AI model card says who I am, and the cashier prints a receipt. On a phone, turn and tilt it to look around.

```
npm install
npm run dev
```

| To change | Edit |
|---|---|
| Jobs, skills, links | `content/profile.ts` |
| Soft skills, languages, hobbies, jokes | `content/personal.ts` |
| Projects | `content/projects.ts` |
| Project numbers, charts and screenshots | `content/details.ts`, images in `public/projects` |
| Long explanations, code excerpts and lessons | `content/deep.ts` |
| "Try it yourself" demos | `components/demos`, `lib/demos` |
| The three pictures on the right wall | photos in a folder `pictures`, then `npm run pictures`; captions in `content/pictures.ts` |
| The 3D shop | `lib/shop3d/world.ts` (what is in it), `lib/shop3d/engine.ts` (camera and clicks) |
| Interface text | `content/dictionary.ts` |

Text exists in English and French, and the build fails if one is missing. A project without a `story` shows as "Restocking soon".

After changing the resume, run `npm run build` and `npm start`, then `npm run resume` in a second terminal to refresh the two PDFs.

## Publishing

Each push to `main` builds the site and publishes it on GitHub Pages (`.github/workflows/pages.yml`). It needs two settings on GitHub: the repository is named `octoDynamo.github.io`, and **Settings > Pages > Source** is **GitHub Actions**.
