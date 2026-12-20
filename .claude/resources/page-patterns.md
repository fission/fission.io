# Page patterns and content architecture

Conventions for docs IA, section pages, blog, and the homepage.
Established in the v1.25 site overhaul (PR #288).

## Docs section order (nav weights)

Getting Started (1) → Concepts (2) → Architecture (3) → Installation (4) → Usage (5) → Troubleshooting (6) → Contributing (7) → Reference (9) → Releases (70).
New top-level sections must slot into this learning path, not append at the end.

## Page skeletons

- **Concept** (`docs/concepts/*`): definition → why it matters → diagram → how it works → related links.
- **Architecture** (`docs/architecture/*`): one-line role in bold → core/optional notice → diagram → responsibilities/flow → config knobs (helm values, cited) → related.
- **Task/usage** (`docs/usage/*`): what you'll accomplish → prerequisites → steps with expected output → verify → troubleshooting links.
- **Installation**: prereqs → tabbed steps → verify with `fission check` → next steps.

## Linking and version rules

- Internal links: plain absolute URLs (`/docs/installation/upgrade/`).
**Never `{{< relref >}}`** on regular content pages — the custom shortcode only resolves section `_index.md` paths and fails the build otherwise.
- Versions in prose: `{{< release-version >}}` / `{{< chart-version >}}` shortcodes, never literals (exceptions: historical rows in `installation/compatibility.md`, release-notes pages about themselves).
- One sentence per line in Markdown (renders identically; diffs become per-sentence).
- Every page needs a front-matter `description:` — see [seo.md](seo.md) for the SEO/LLM rules.
- Auto-generated pages are off-limits to hand edits: `docs/reference/fission-cli/*`, `crd-reference.md`.
- `metrics-reference.md` has no generator; update it by hand from the metric definitions in fission source (`pkg/**/metrics.go`).

## Catalog pages (environments, examples)

Hugo uses `layouts/shortcodes/catalog.html` to render both catalogs from `static/data/*.json`.
The filters in `assets/js/catalog.js` use `q` for search and repeated `language`, `trigger` and `level` URL parameters for selections.
The environments page uses `builder=1` to show only runtime images with a builder.

- Keep on any change: search box, language filter, live results count (`aria-live="polite"`), empty-state messages.
- Style hooks are the `.env-card*` / `.example-card*` / `.catalog-*` SCSS namespaces, **no inline styles**.
- Examples page groups by language with `.example-group__header` (logo + name + count); groups with zero visible examples are hidden.
- Data schemas + update flow: see the `update-environments-catalog` and `update-examples-catalog` skills.

## Blog

- **Categories** (fission enum): reuse `["Tutorials"]` (how-tos) or `["Fission"]` (project/release news) — don't invent new ones (lonely taxonomy pages).
- List page is a card grid: local override `layouts/blog/list.html`; thumbnail resolution order is front-matter `images` → page-bundle resource matching `*featured*` → branded navy fallback.
- Docs-only meta links ("Create child page", doc issues) are hidden on blog via `.td-blog .td-page-meta__*` CSS in `_styles_project.scss` (needs `!important`); "Edit this page" stays.
- Authoring mechanics (front matter, featured image ≈1000×563 → list-card + OG, the Docsy `_td-content.html` layout trap, automatic byline/reading-time): see the **`write-hugo-blog-post`** skill.

## Homepage (`content/en/_index.html`)

The homepage uses a single responsive layout.
Release links use the `release-version` shortcode.
Language links select the matching environment by its exact name.

## Support page

`content/en/support/_index.html`: purple hero (sized to content, no fixed min-height) → sponsor cards (`.support-sponsor`, flex-centered logos with `object-fit: contain`) → "Looking for help?" strip (`.support-help`) → community cards (`.support-community`, single responsive block).
