## Fix Build Error Prompt

Build failed (GitHub Actions or local).

1. Ask for the error message / logs
2. Identify if it's:
   - Content validation error (Zod) → fix content/*.md
   - Template error → fix src/templates/
   - Build script bug → fix src/build.js
   - Dependency issue → check package.json
3. Apply minimal fix
4. Run `npm run build:validate` locally if possible
5. Push and verify Actions pass

Reference: CONTRIBUTING.md, src/build.js schemas