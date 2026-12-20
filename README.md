# Abderrahmani Hamza - Portfolio

Source code of my portfolio: <https://adr-zero1.github.io/Portfolio/>. A single-page site built with React and Vite, with a terminal look inspired by my interest in cybersecurity.

## Features

- **Hero**: an animated elliptic curve, y² = x³ + 7 over a small finite field (the secp256k1 equation), stepping through the multiples of a point.
- **Projects**: my public cryptography projects.
- **Knowledge base**: learning resources sorted by topic, usable with the keyboard.
- **Contact**: direct links and a small interactive terminal (type `help`).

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

## Change the content

All the content lives in `src/data/`:

| File | Content |
| --- | --- |
| `projects.js` | Projects |
| `skills.js` | Skills |
| `resources.js` | Knowledge base |
| `contacts.js` | Email and social links |

## Deployment

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`. In the repository settings, **Pages > Source** must be set to **GitHub Actions**.

## Security

- The production build ships a strict Content Security Policy (see `vite.config.js`): no inline scripts and no third-party resources.
- Fonts are self-hosted, so visitors make no request to an outside service.
- Terminal input is rendered as text, never as HTML.
