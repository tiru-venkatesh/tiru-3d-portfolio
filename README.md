# Tiru Venkatesh — 3D Motion Portfolio

An interactive motion portfolio by Tiru Venkatesh (@lockintiru): cinematic typography, portrait and scroll effects, projects, research, interactive journeys, showreel previews, and a downloadable CV.

## Run locally

Serve the ready-to-use static site over HTTP:

```sh
python -m http.server 8080 -d dist
```

Open http://localhost:8080. The editable HTML, CSS, JavaScript, and all local media assets are in `dist/`. `generate.mjs` is the original 3D monogram generation script.

## Deploy on Vercel

Import this repository. The included `vercel.json` specifies the Other framework preset and serves `dist/` as a static site without a build step. No deployment credentials are included.

## Third-party assets

The bundled Three.js and font notices are included in `dist/`. Review media and personal CV contents before making this repository or a deployment public.
