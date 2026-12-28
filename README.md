# Arihant Mahajan · AI engineering portfolio

A personal 3D portfolio built with React, Three.js, React Three Fiber and PDF.js. GitHub Pages serves the completed site from **main → /docs**. There is no hosted database or ChatGPT dependency.

## Editing the site

Open **Owner sign in** in the site footer or go to the [editor](https://arihantmahajan585m.github.io/Arihant-portfolio/#settings). Only the owner of this repository can publish changes through the editor.

1. Create a short-lived **fine-grained GitHub token** for **Only select repositories → Arihant-portfolio** with **Contents → Read and write**. Keep all other optional permissions off.
2. Paste it only in the owner dialog on your own GitHub Pages site. The editor sends it directly to GitHub's API. It is kept in memory until you sign out or reload. Never put a token into a public file, a portfolio field, or chat.
3. Choose **Edit profile** for contact information, photo, introduction, education and skills. Use **Projects → New section** to create a domain, then add projects there with their own thumbnails, galleries, videos and links. The **Resume** page displays the PDF you upload. Use **Replace PDF** to change it.
4. **Save changes** makes a commit on main. GitHub Pages then rebuilds the public site. Reload after deployment to see what visitors see. Download backups from **Edit profile → Backup** before making major changes.

Only publish information you want publicly accessible. Anyone can view the static files, portfolio JSON, résumé, and project media. Removing an upload from the current site does not erase it from Git history. Personal access tokens must never be included in the repository.

## Development

Use Node.js 22 or newer. Run `npm ci`, then `npm run dev` for a local preview. Owner login is disabled on other origins. Run `npm test` for local storage adapter tests. Run `npm run build` and commit the updated `docs` directory to publish code changes. The build preserves `docs/portfolio.json` and `docs/api/media`.

You can also update the portfolio data directly in [docs/portfolio.json](docs/portfolio.json) and commit media in [docs/api/media](docs/api/media). Attachments are served relative to the repository path.
