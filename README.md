# Zarin Anjum Saimee — Portfolio

A personal portfolio website for **Zarin Anjum Saimee**, built with plain HTML, CSS, and JavaScript — no frameworks, no build step.

## Live sections

- **Home** — introduction, portrait, availability, and quick links
- **About** — bio, education, toolkit, experience, awards & certifications
- **Works** — selected projects, a research paper, and links to GitHub
- **Contact** — email, phone, location, and social profiles

A light/dark theme switch lives in the navbar. The chosen theme is saved in `localStorage`, and the page defaults to dark.

## Project structure

```text
index.html                        Single-page site
css/styles.css                    Design tokens, layout, components, responsive rules
js/main.js                        Theme, navigation, scroll reveals, pointer effects
assets/favicon.svg                Monogram favicon
ZA_cv.pdf                         Downloadable CV
assets/Zarin-Anjum-Saimee-CV.docx Legacy CV
profile_picture.jpg               Portrait used in the hero
sample1.png / sample2.png         Design references
```

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

The site is static and works on GitHub Pages, Netlify, Vercel, or any static host.
For GitHub Pages, publish from the repository root.

## Notes

- Fonts are loaded from Google Fonts (Bricolage Grotesque, Instrument Serif, Inter).
- All motion respects `prefers-reduced-motion`.
- The layout is responsive from small phones up to wide desktops.
