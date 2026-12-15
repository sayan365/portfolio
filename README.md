# Sayan Das

Personal portfolio with twelve project stories, interactive name and role illustrations, a Kolkata taxi game, and optional Web Audio effects.

## Run locally

Open index.html in your browser or run `python -m http.server 8000` from this folder. No build command or environment variables are required.

## Structure

- `index.html` contains the project stories and structured Person data. The stories remain readable with JavaScript disabled.
- `style.css` handles layout, themes and reduced motion.
- `main.js` draws the taxi game and handles project tabs and preferences.
- `sound.js` synthesizes interaction sounds with Web Audio. Sound is enabled by default where allowed, and mute is saved locally.
- `llms.txt` and `profile.json` provide the same project information for text readers and agents. Update both when changing project details.
- `licenses.txt` includes the notices for Geist, IBM Plex Mono, Caveat, Lucide and Simple Icons.

## Hosting

Cloudflare Pages can serve the repository root directly from the main branch.

The portfolio follows the system colour scheme until the visitor chooses a theme manually. The game score, layout, sound and colour theme preferences stay in local storage.
The /activity Pages Function reads the public GitHub contribution calendar and caches it for six hours. calendar.json and the embedded snapshot keep a dated graph available offline or during upstream failures. No access token is required.

The hover portrait is an AI-stylized version of my Twitter photo. The motorcycle print uses a screenshot of MotoAlbum.

Project previews use captured public demos and public repository screenshots for Mentionish, DealFlow and SmartGallery.

Only sayanv0.pages.dev follows main. Automatic builds are disabled on the old project, whose last deployment (b6e0aac) redirects its homepage to https://sayanv0.pages.dev/. Only publish the contact-redacted Sayan-Das-Resume.pdf here.
