# Abderrahmani Hamza - Portfolio

Source code of my portfolio: <https://adr-zero1.github.io/Portfolio/>. A single-page site built with React, Vite and Three.js, about cybersecurity, web development and video editing.

## Features

- **Hero**: a working Enigma in 3D, with the historical wiring of rotors I, II and III and reflector B. Type a message: the rotors step, and the current runs in (blue), through the reflector and back out (violet). Type the result to get the message back. It is a museum piece, not a way to protect anything.
- **Background**: one scene behind the whole page. About 16,000 particles form a sea, then a new shape in each section. The torus in Projects is a real elliptic curve: every point of y² = x³ + 7 modulo 16001.
- **About**: a live SHA-256 demo that shows how many bits change when one letter does.
- **Services**: what I can help with. Each card opens the contact section with the right subject already chosen.
- **Projects**: a selection of my public repositories, filtered by category, with languages and dates read from GitHub.
- **Knowledge base**: learning resources with topic filters and search (press `/`).
- **Terminal**: type `help`. Tab completes, the up and down arrows recall commands.

## Run it locally

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
npm install
npm run dev
```

Vite prints the local address, usually `http://localhost:5173/Portfolio/`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with ESLint |
| `npm run sync` | Reads my public repositories from the GitHub API into `src/data/github.json` |

## Where things are

| Path | Role |
| --- | --- |
| `src/lib/enigma.js` | The cipher, with no graphics |
| `src/world/machine.js` | The 3D Enigma |
| `src/world/shapes.js`, `field.js` | Particle shapes and the way they change |
| `src/world/sky.js` | Nebula, stars and drifting letters |
| `src/world/index.js` | Rendering loop, scroll, mouse |
| `src/components/` | Page sections |
| `scripts/sync-github.mjs` | Reads the GitHub API |

## Change the content

All the content lives in `src/data/`:

| File | Content |
| --- | --- |
| `projects.js` | Projects and their categories |
| `github.json` | Languages and dates, written by `npm run sync` |
| `services.js` | Services |
| `topics.js` | Subjects offered in the contact section |
| `skills.js` | Skills |
| `interests.js` | Interests in the About section |
| `resources.js` | Knowledge base and its categories |
| `contacts.js` | Email and social links |

### Add a project

1. Run `npm run sync`. It names every public repository that is not on the site yet.
2. Add an entry to `src/data/projects.js`: `repository`, `title`, `description`, `technologies` and `categories`. `featured`, `demo`, `highlights` and `image` are optional.
3. For a screenshot, save a WebP of about 1200 by 750 in `src/assets/projects/` and give its name in `image.file`.

To leave a repository out for good, add its name to `skippedRepositories`.

GitHub is read when the site is built, never by the visitor's browser. If the API is down or the rate limit is reached, the build uses the last saved `github.json`. If a repository is no longer public, its card stays but its links disappear.

### Add a portrait

Save a square photo as `src/assets/portrait.webp` (`.avif`, `.jpg` and `.png` work too). The hero then shows it in the middle of the rotors; without that file, the machine stands alone. Remove the metadata first, since phone photos can contain a location:

```bash
cwebp -metadata none -resize 960 960 photo.jpg -o src/assets/portrait.webp
```

## Performance and accessibility

- Three.js loads in a separate file, after the page is readable.
- Phones get fewer particles and a lower resolution, and any device that cannot keep up drops its resolution by itself.
- With data saver on or without WebGL, a wiring diagram drawn in SVG replaces the 3D scene.
- `prefers-reduced-motion` turns the animations off, and the pause button stops the whole scene.

## Deployment

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`. In the repository settings, **Pages > Source** must be set to **GitHub Actions**.

## Security

- The production build ships a strict Content Security Policy (see `vite.config.js`): no inline scripts and no third-party resources. It is a meta tag because GitHub Pages cannot send custom headers, which also means `frame-ancestors` cannot be used.
- Fonts are self-hosted, so visitors make no request to an outside service.
- Terminal input is only compared with a fixed list of commands and rendered as text, never as HTML.
