# Soragh Rimal — Personal Website

A fast, SEO-ready Jekyll personal website built for **GitHub Pages** with a Dark Knight (obsidian, gunmetal & tactical gold) Material Design 3 Expressive aesthetic and smoked frosted-glass cards.

## Features

* **3D Skeletal Mount Everest:** Pure WebGL 360° orbiting wireframe massif (`assets/js/everest-3d.js`) with a matching vector SVG first-frame poster (`assets/images/everest-poster.svg`).
* **Custom Brand Logo & Ambient Effects:** Circuit-engraved Razor Bevel `S-over-R` hex logo (`assets/images/logo.svg`, also used as favicon), subtle skeletal bats (`assets/js/bats.js`), and a slow-connection bat loading screen (`_includes/loader.html`).
* **Outcome-Focused Sections:** Hero carousel, Services & Engagement, Selected Work case studies (`_work/`), collective Track Record & Skills (`_data/`), Writing (`_posts/`), and uniform section heights.
* **Lead Capture & UX:** Formspree-ready contact form with auto-expanding 8,000-character message box, custom dropdown arrow, Cal.com/Calendly booking link, lazy loading (`content-visibility: auto` + `IntersectionObserver`), and interactive glitch `404.html` terminal.
* **Compliance & SEO:** `Person` JSON-LD schema, `jekyll-seo-tag`, `jekyll-sitemap`, `jekyll-feed`, `robots.txt`, `/terms/` page, and GDPR-friendly cookie consent banner (`localStorage`).

## Before Publishing

Update the two remaining `# TODO` placeholders in `_config.yml`:

* `author.booking_url` — your Cal.com or Calendly link
* `formspree_endpoint` — your Formspree form endpoint (`https://formspree.io/f/...`)

*(If deploying to a custom domain or project repository instead of `soragh.github.io`, update `url` and `baseurl` in `_config.yml`.)*

## Deploy to GitHub Pages

1. Push this repository to the `main` branch on GitHub.
2. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. `.github/workflows/pages.yml` installs Ruby `3.3` + Bundler, builds the site with Jekyll, and deploys automatically.

## Local Preview

```bash
bundle install
bundle exec jekyll serve --livereload
```

Open `http://127.0.0.1:4000/`.
