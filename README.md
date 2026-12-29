# Arihant Mahajan — AI portfolio

React, Three.js, React Three Fiber and PDF.js. Hosted as a static website on GitHub Pages and built automatically by GitHub Actions.

## Deploy to GitHub Pages

1. In the repository, open Settings → Pages.
2. Under Build and deployment → Source, select GitHub Actions.
3. The Deploy portfolio workflow runs on pushes to main. If no run starts, open Actions → Deploy portfolio → Run workflow.
4. Open https://arihantmahajan585m.github.io/Arihant-portfolio/ once deployment succeeds.

The project uses a standard GitHub-hosted runner in a public repository. No AWS account, paid hosting plan, or separate database is required.

## Edit your portfolio

Open the owner editor directly using the portfolio URL with `#settings`. Public visitors have no editor link or edit controls; the editor requires verified owner credentials.
1. Create a short-lived fine-grained GitHub token for **Only select repositories → Arihant-portfolio** with **Contents → Read and write**. Leave other optional permissions off.
2. Enter it only in the actual portfolio's owner dialog. It is sent directly to GitHub and kept in memory for the active session only. Never share the token, commit it, or paste it in a chat.
3. Manage profile settings and the home image, project domains, thumbnails, galleries, video links, and resume PDF.
4. Save Changes commits updated portfolio data and referenced uploads to main. GitHub Actions builds and publishes them automatically.

The public site displays your public information. GitHub verifies write permissions and the owner identity. Deleting old media from the site does not purge Git history. Visitors never have write access.

## Storage

Profile and projects: docs/portfolio.json. Images and PDF files: docs/api/media/. All persistent portfolio data is owned by the repository. No separate database or other backend is required. Keep the portfolio backup and GitHub repository.

## Development

Node.js 22+, npm ci, npm test, npm run dev, npm run build. The build preserves docs/portfolio.json and uploaded files. The production build is published from docs by the GitHub Actions workflow.
