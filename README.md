<div align="center">

# ZYAD <span>ABDELFATTAH</span>

**GIS Developer · QA Engineer · Web Developer · Product Manager**

A 3D portfolio: a live topographic map of Egypt (contours, survey points and a pin at every project site) behind a single wide name line and a cut-out portrait.

[**Live site →**](https://zyad-mohamed-abdelfattah.vercel.app)

</div>

---

## Pages

| Page | What it shows |
|---|---|
| [`/`](https://zyad-mohamed-abdelfattah.vercel.app) | Hero, GeoPilot, projects that fall into place as you scroll, tracks, experience, skills, certificates |
| [`/gis.html`](https://zyad-mohamed-abdelfattah.vercel.app/gis.html) | GIS & surveying: 13 projects with full map sheets, field-to-sheet workflow |
| [`/qa.html`](https://zyad-mohamed-abdelfattah.vercel.app/qa.html) | QA testing: 20 reports, defects by severity, sample bug reports |
| [`/web.html`](https://zyad-mohamed-abdelfattah.vercel.app/web.html) | Web: WordPress, WooCommerce and Flutter work, public repositories |
| [`/data.html`](https://zyad-mohamed-abdelfattah.vercel.app/data.html) | Data entry & SEO |

## Pinned links (one per job type)

Send the link that matches the job. The site opens with that track first: its projects, its CV and its role.

| Applying for | Link |
|---|---|
| GIS | `https://zyad-mohamed-abdelfattah.vercel.app/?focus=gis` |
| QA | `https://zyad-mohamed-abdelfattah.vercel.app/?focus=qa` |
| Web | `https://zyad-mohamed-abdelfattah.vercel.app/?focus=web` |
| Data entry | `https://zyad-mohamed-abdelfattah.vercel.app/?focus=data` |

Add `&theme=ocean`, `emerald`, `violet` or `crimson` to change the accent colour (orange is the default).

## Built with

Plain HTML, CSS and JavaScript modules, no build step. **Three.js** for the terrain (a GLSL contour shader with a UTM grid and a radar pulse), CSS 3D for the rings and card stacks.

```
index.html, main.js     home page
gis|qa|web|data.html    track pages, all rendered by track.js
data.js                 every project, certificate, skill and track in one place
world.js                the 3D map shared by all pages
ui.js                   gallery, self-spinning rings, theme picker, counters
```

Run locally with any static server, for example `python -m http.server`. Pushing to `main` deploys to Vercel.
