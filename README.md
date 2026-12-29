# Soragh Rimal — Personal Website

Live site: **[https://soragh.github.io](https://soragh.github.io)**

## Preview URLs

| View | Live (GitHub Pages) | Local (`jekyll serve`) |
|---|---|---|
| Homepage | https://soragh.github.io/ | http://127.0.0.1:4000/ |
| Winter Snow | https://soragh.github.io/?season=winter | http://127.0.0.1:4000/?season=winter |
| Fall Leaves | https://soragh.github.io/?season=fall | http://127.0.0.1:4000/?season=fall |
| Seasonal Off | https://soragh.github.io/?season=off | http://127.0.0.1:4000/?season=off |
| Writing | https://soragh.github.io/writing/ | http://127.0.0.1:4000/writing/ |
| Case Study — Data Extraction | https://soragh.github.io/work/data-extraction-platform/ | http://127.0.0.1:4000/work/data-extraction-platform/ |
| Case Study — Operations Automation | https://soragh.github.io/work/scaling-engineering-delivery/ | http://127.0.0.1:4000/work/scaling-engineering-delivery/ |
| Terms & Cookie Notice | https://soragh.github.io/terms/ | http://127.0.0.1:4000/terms/ |
| Interactive 404 Page | https://soragh.github.io/404.html | http://127.0.0.1:4000/404.html |

A fast, security-hardened, SEO-ready Jekyll personal website built for **GitHub Pages**, designed with a **Dark Knight** (obsidian, gunmetal & tactical gold) Material Design 3 Expressive aesthetic and smoked frosted-glass cards.

## Features

* **3D Skeletal Mount Everest:** Pure WebGL 360° orbiting wireframe massif (`assets/js/everest-3d.js`) paired with a matching vector SVG first-frame poster (`assets/images/everest-poster.svg`).
* **Custom Brand Identity:** Original circuit-engraved Razor Bevel `S-over-R` hex logo (`assets/images/logo.svg`, also used as the browser favicon).
* **Ambient & Seasonal Effects:**
  * Subtle skeletal bats gliding across the viewport (`assets/js/bats.js`).
  * Automatic winter **snow** (Dec–Feb) and fall **leaves** (Sep–Nov) (`assets/js/seasons.js`) that stay behind cards, **pile up persistently** (`localStorage`) along cards and standalone buttons while idle, and shake off on scroll.
  * Preview any season with `?season=winter`, `?season=fall`, or `?season=off`.
* **Slow-Connection Loader & Lazy Loading:** Skeletal bat wings flapping loader (`_includes/loader.html`, `assets/js/loader.js`) shown only on slow connections (`>450ms` or `2g`/`3g`), plus `IntersectionObserver` scroll reveals and idle-loaded ambient scripts.
* **Lead Capture & UX:** Hero carousel, Services & Engagement, Selected Work case studies (`_work/`), collective Track Record & Skills (`_data/`), Writing (`_posts/`), uniform section heights, Cal.com booking (`https://cal.com/soragh/30min`), and a Formspree-ready contact form with an auto-expanding 8,000-character message box.
* **Interactive 404 Page:** Chromatic gold/steel glitch `404` heading with a 3D mouse-tilt card and prototype-safe navigation terminal (`404.html`, `assets/js/error-404.js`).
* **Performance & Clean Code:** Zero inline CSS, zero inline JS (aside from JSON-LD structured data), and minified CSS, JS, and SVG assets.
* **Security & Compliance:** Strict `script-src 'self'` Content Security Policy, `strict-origin-when-cross-origin` referrer policy, `Permissions-Policy`, `.well-known/security.txt`, `/terms/` page, GDPR-friendly cookie consent banner, and `persist-credentials: false` in GitHub Actions.
* **SEO:** `Person` JSON-LD schema, `jekyll-seo-tag`, `jekyll-sitemap`, `jekyll-feed`, and `robots.txt`.

## Remaining Setup Before Going Fully Live

1. **Formspree endpoint:** In `_config.yml`, replace `YOUR_FORM_ID` in `formspree_endpoint` with your Formspree form ID so the contact form submits live inquiries.
2. **GitHub Pages source:** In GitHub, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Optional custom domain:** If you add a custom domain later, update `url:` in `_config.yml`.

## Deployment

`.github/workflows/pages.yml` automatically builds and deploys the site with Jekyll on every push to `master` or `main`.

> **Note:** `ddns.txt` from the original repository is intentionally preserved in the root directory.

## Local Preview

```bash
bundle install
bundle exec jekyll serve --livereload
```

Open `http://127.0.0.1:4000/`.

## License

This project's code and original vector assets are released under the **MIT License** — see [LICENSE](LICENSE).
