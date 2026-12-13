## Add Listing Prompt

User wants to add a new [business|group|event|info] listing.

1. Ask for the type if not specified
2. Show the front-matter schema from CONTRIBUTING.md
3. Create the Markdown file in content/<type>/
4. Run `npm run build:validate` to verify
5. Remind user to push for deploy

Reference: CONTRIBUTING.md#front-matter-schema