# BiteSparks

A fast, responsive, SEO-focused recipe website designed for an international English-speaking audience using US and UK English.

## Stack
- Static HTML/CSS/JavaScript
- GitHub Pages
- Structured recipe content in `data/recipes.json` (core) and `data/recipes-batch-01..26.json`, merged at runtime by `assets/js/recipe-batch-loader.js`
- Recipe videos in `data/videos.json` and `data/videos-batch-*.json`
- Generated static recipe/category pages and `sitemap.xml` committed to the repo
- JSON-LD structured data for recipes and website search
- GitHub Actions validation

## Content workflow
1. Add the recipe object to the latest `data/recipes-batch-NN.json`. Keep each `id` and `slug` unique and URL-safe. If you create a new batch file, register it in `assets/js/recipe-batch-loader.js`.
2. Add the English YouTube video entry to a `data/videos-batch-NN.json`, keyed by recipe id, with original channel attribution.
3. Add `'recipe-id': 'Category'` to `publishedBatchCategories` in `assets/js/recipe-batch-loader.js`. Batch recipes stay `status: draft` in the file; this map is what publishes them. Without it, the recipe never appears.
4. Add a unique recipe image under `assets/images/recipes/`.
5. Run `node tools/build-static-seo-pages.js` to regenerate static pages and the sitemap, then run the validators in `.github/`.
6. The local `admin/` helper generates recipe + video JSON in the current format.
7. Commit changes to `main`.

## Language rule
All public BiteSparks content must be English only, using US or UK English. Recipe videos must be genuinely English-language videos, not merely labelled as English in metadata.

## SEO checklist
- Maintain unique titles and descriptions.
- Use descriptive recipe slugs.
- Provide optimized, relevant images with useful alt text in the UI.
- Keep `sitemap.xml` current as public URLs grow.
- Verify the deployed site in Google Search Console after launch.

## Monetization readiness
Ad slots, affiliate content, analytics, and newsletter integrations should be added only after their providers and consent requirements are configured. Do not put provider secrets or API keys in this static site.

## Deployment
GitHub Pages serves the `main` branch directly at the custom domain in `CNAME`: https://bitesparks.com/. There is no deploy workflow; committing to `main` publishes, and GitHub Actions only validates. Keep canonical URLs and `sitemap.xml` on https://bitesparks.com/.
