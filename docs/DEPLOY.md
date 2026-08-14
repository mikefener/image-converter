# Deploying Image Converter demo

Options:

- Netlify: connect the repository, set the publish directory to the repository root, and enable continuous deploy. `netlify.toml` is provided.

- Vercel: import the repo and deploy as a static site. `vercel.json` is included.

- GitHub Pages: the provided GitHub Action (`.github/workflows/deploy-gh-pages.yml`) will publish the repository root to the `gh-pages` branch automatically on pushes to `main`/`master`.

Recommended steps:

1. Add secrets if using Netlify or other providers.
2. Optionally enable Plausible/Fathom by setting env vars and adding the script snippet in `template.html`.
3. For ad monetization, add your ad network script to the `#ad-slot` placeholder in `template.html` and pages.
