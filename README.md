# Sameer Bharti

Edit public/index.html for the bio and projects. The calendar uses a Cloudflare Pages Function. Opening index.html directly only previews the static layout.

With Git and current Node.js LTS installed, run these in the project folder.

    node test.mjs
    npx wrangler pages dev public

Open the localhost address printed by Wrangler. LeetCode GraphQL and the third-party GitHub contributions API can rate-limit requests or change. The calendar uses UTC dates and caches successful responses for an hour. Counts refer to submissions or contributions, not unique problems.

## VS Code

    git clone https://github.com/sAm-23-eer/portfolio.git
    cd portfolio
    code .

## Publish

In Cloudflare Workers & Pages create a Pages project, connect this GitHub repository, choose main, no framework, build command exit 0 and output public. Keep functions at the repo root. Use the free pages.dev address. Check both activity options after deploying.
