# Sachi Jha — Portfolio

Cinematic Next.js portfolio of **Sachi Jha** — Full-Stack Developer & AI/ML Engineer, CS undergrad at VIT Bhopal. Built around her Generative AI / LLM projects, full-stack work and open-source contributions (GSSoC).

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
npm start
```

## Project structure

```
app/              → routes, layout, metadata, opengraph image
components/
  sections/       → Hero, About, WorkExperience, Projects, Publications/Footer, VideoIntro
  three/          → CinematicLayer (bokeh effect)
  ui/             → Navbar and shared UI
data/
  profile.json    → bio, stats, skills, education, experience, projects, publications, socials
  content.json    → hero pills, section labels, footer copy
lib/
  siteConfig.js   → SITE_URL
public/
  assets/         → images/video
  favicons/       → favicon set + manifest.webmanifest
styles/           → CSS Modules per component/section
```