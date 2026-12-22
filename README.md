# Shailesh Sinha — Personal Writing Website

A calm, simple personal site for essays, research, and opinions in English and Hindi. Built with Astro (static output) and hosted on GitHub Pages.

Live site: `https://sinhashailesh.github.io/Shailesh-web/`

## How to edit without code (Pages CMS)

You can edit everything from your browser or phone using [Pages CMS](https://app.pagescms.org):

1. Open [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub (`sinhashailesh`).
2. Install the Pages CMS GitHub App on `sinhashailesh/Shailesh-web`.
3. Select the repository. Every save commits directly to `main`, and GitHub Actions automatically rebuilds and updates the live site.

## How to add a post

1. In Pages CMS, open **Writing** and choose **Add an entry**.
2. Fill in **Title**, **Summary**, **Type** (`Essay`, `Research`, or `Opinion`), **Topic**, and **Language** (`English` or `Hindi`).
3. Set **Publish time (IST)**. This field is required — the build will stop if it is missing. Times you enter are treated as Asia/Kolkata (IST).
4. Leave **Updated time** blank unless you revise the post later.
5. Turn **Pin to top of Home** on for at most one post you want highlighted at the top of the Home timeline.
6. Keep **Draft** turned on while writing. Uncheck it when you are ready to publish.
7. Click **Save**.

### Extra post features

- **Images with captions:** Upload an image in the editor and add a caption title in Markdown like `![Alt text](/uploads/photo.jpg "Your caption here")`.
- **Tables:** Standard Markdown tables automatically scroll horizontally on small phone screens.
- **Footnotes:** Use `[^1]` in the text and define `[^1]: Your note.` at the bottom.
- **Charts from CSV:** Paste a fenced `chart` block for a bar or line chart with a title and source line:

  ````markdown
  ```chart
  type: bar
  title: India Real GDP Growth (%)
  source: MoSPI
  unit: %
  ---
  Year,Growth
  FY22,9.7
  FY23,7.0
  FY24,8.2
  ```
  ````

  Change `type: bar` to `type: line` for a line chart. Multiple columns after the first column draw multiple lines or grouped bars.

- **Mermaid diagrams:** Paste a fenced `mermaid` block:

  ````markdown
  ```mermaid
  flowchart LR
    A[Policy] --> B[Investment] --> C[Growth]
  ```
  ````

## How to add media

1. In Pages CMS, open **Media** and choose **Add an entry**.
2. Fill in **Title**, **Description**, and **Publish time (IST)**.
3. Choose **Photo** and upload an image (with alt text), **or** choose **Video (embed by link)** and paste a YouTube or Vimeo link. Do not upload large video files to the repository.
4. Uncheck **Draft** and click **Save**.

## How to edit About and contact links

- **About page:** Open **About page** in Pages CMS to update your name, optional profile photo, one-line bio, location, education, and body text (`src/content/about/about.md`).
- **Site settings & contact links:** Open **Site settings** in Pages CMS to update your display name, one-line bio, email, X link, and LinkedIn link (`src/data/settings.json`). Leave any contact link empty to hide it from the site.

## Sample drafts

Two sample posts (one English, one Hindi) and two sample media items are included with `draft: true`. They never appear on the live site, RSS feed, or sitemap. You can delete them once you publish your own writing.

## Local commands

```bash
npm install
npm run dev           # Start local dev server
npm run build         # Production build (excludes drafts)
npm run build:drafts  # Local preview build including drafts
npm run preview       # Preview the built dist/ folder
```