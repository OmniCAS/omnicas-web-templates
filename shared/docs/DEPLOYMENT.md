# OmniCAS Static Deployment Contract

Every template builds into a self-contained static `dist/` directory containing `index.html`, ES modules, `style.css`, `data.json`, and `version.json`.

1. Run `npm run check` locally before pushing.
2. Push to `main` on the public `OmniCAS/<slug>` GitHub repository.
3. Publish `dist/` atomically to `/srv/<site>/releases/<timestamp>-<shortsha>` and flip `/srv/<site>/current`.
4. Verify `https://<domain>/version.json` matches the pushed commit SHA.
