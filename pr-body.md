## Fix for CSS not loading on GitHub Pages project site

This PR implements the fix for Issue #3.

### Problem
GitHub Pages project sites are served from a subpath (`/Lal-Lal/`), but templates used absolute paths (`/styles.css`) which 404'd.

### Solution
- Added `BASE_PATH` environment variable (defaults to `/Lal-Lal`)
- Prepended `basePath` to all generated URLs:
  - Resources: CSS, manifest, favicon, Service Worker
  - Navigation: logo, nav links, cards, view-all buttons
  - Breadcrumbs & footer links
  - Sitemap, robots.txt, PWA manifest
- Updated all 4 templates to use `{{basePath}}` placeholders
- Fixed detail template to use `backText` variable instead of unrendered conditionals

### Testing
- Build passes with `BASE_PATH=/Lal-Lal`
- CSS loads at `/Lal-Lal/styles.css` (200 OK)
- All internal links have correct prefix
- Sitemap/robots/manifest updated

### Future
When custom domain `lallal.com` is configured, build with:
```
BASE_PATH= npm run build
```

### Linked Issue
Closes #3