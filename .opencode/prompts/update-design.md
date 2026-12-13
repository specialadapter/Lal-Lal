## Update Design Prompt

User wants to change visual design (colors, spacing, typography, layout).

1. Ask what specifically to change (colors? spacing? component? layout?)
2. Reference design.md for current tokens and rationale
3. Edit src/styles.css :root tokens for color/spacing/type changes
4. Edit src/styles.css component rules for component changes
5. Edit src/templates/*.html for structural changes
6. Run `npm run dev` or push to verify
7. Update design.md tables to match new values

Reference: design.md, technology.md