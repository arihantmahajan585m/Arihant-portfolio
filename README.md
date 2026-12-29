# Arihant Mahajan — AI portfolio

React, Three.js, React Three Fiber and PDF.js. The portfolio is intended for AWS Amplify Hosting, connected to this repository's main branch.

## Deploy to AWS Amplify

Choose the Basic ($0/month) plan if available in your account. Do not enable a paid plan, overages, custom domain purchase, or additional AWS services solely for this site. Connect only this repository in the Amplify GitHub app. Select branch main. The build settings are already provided in amplify.yml. Amplify serves docs after the production build.

The build configures the owner editor for the app's exact default HTTPS domain (main.<app ID>.amplifyapp.com), and never requires AWS credentials in the frontend. GitHub Pages is also supported by a regular local build.

## Edit your portfolio

Visit the deployed site in its own browser tab and click **Owner sign in** in the footer (or add #settings to the site URL).
1. Create a short-lived fine-grained GitHub token for **Only select repositories → Arihant-portfolio** with **Contents → Read and write**. Leave other optional permissions off.
2. Enter it only in the actual portfolio's owner dialog. It is sent directly to GitHub and kept in memory for the active session only. Never share the token, commit it, or paste it in a chat.
3. Manage profile settings and the home image, project domains, thumbnails, galleries, video links, and resume PDF.
4. Save Changes commits updated portfolio data and referenced uploads to main. Amplify's automatic branch deployment publishes them.

The public site displays your public information. GitHub verifies write permissions and the owner identity. Deleting old media from the site does not purge Git history. Visitors never have write access.

## Storage

Profile and projects: docs/portfolio.json. Images and PDF files: docs/api/media/. All persistent portfolio data is owned by the repository. No AWS database or other backend is required. Keep the portfolio backup and GitHub repository.

## Development

Node.js 22+, npm ci, npm test, npm run dev, npm run build. The build preserves docs/portfolio.json and uploaded files. When working on the default Amplify domain, use the supplied amplify.yml rather than a custom build command.
