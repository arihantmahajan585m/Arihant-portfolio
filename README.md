# Arihant Mahajan — AI portfolio

React, Three.js, React Three Fiber and PDF.js. The public website is served by GitHub Pages, built automatically by GitHub Actions.

## Owner MFA upgrade (staging)

This branch replaces browser-based GitHub tokens with Supabase email/password login and TOTP verification. Do not merge into main until the dedicated owner project, secrets, owner UUID and test deployment are ready. Public visitors do not see an editor or need Supabase to view projects and résumé.

### One-time setup
1. Use a dedicated **Free** Supabase project (do not modify another app's project). Free projects may pause after inactivity; restore the project to edit again. The public GitHub Pages site is unaffected.
2. In Authentication, enable password-based email login and TOTP enrollment and verification. Disable public signups. Create and confirm one owner user using the dashboard's administrative user-creation interface. Copy that user's UUID (not email) for the backend allowlist.
3. In the Supabase Edge Functions secrets settings, add `PORTFOLIO_OWNER_ID` (the owner UUID) and `PORTFOLIO_GITHUB_TOKEN` (a **new**, repository-scoped fine-grained personal access token permitting Contents read/write for Arihant-portfolio only). Never publish the token, use it as a VITE_ variable, or paste it in chat. Revoke the earlier exposed token. After migration, revoke any old editor tokens.
4. Deploy the `portfolio-owner` Edge Function from `supabase/functions/portfolio-owner/` with JWT verification enabled. The function independently verifies the Supabase user session, exact owner UUID, issuer, expiry, AAL2, and TOTP authentication method before it can call GitHub.
5. Configure repository Actions variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with the dedicated project's public URL and publishable client key. Do not use a Supabase service-role key. Build and test the owner flow (password followed by authenticator enrollment/verification), then merge and verify the live Pages deployment.
6. Open https://arihantmahajan585m.github.io/Arihant-portfolio/#settings in your own browser tab. Use the owner email/password, enroll the authenticator by scanning the displayed QR code, and supply its code. Subsequent sign-ins use the current six-digit code. Keep the password, setup QR, and TOTP seed private. Use the Supabase dashboard's secure account recovery and factor management if you lose access.

## Publish and storage

Manage profile settings, hero image, project domains, thumbnails, galleries, video links and resume PDF from the owner editor. Save Changes commits portfolio data and attachments to the main branch through the protected Edge Function. The GitHub Actions workflow builds and publishes the website.

Source data: `docs/portfolio.json`. Images and PDF files: `docs/api/media/`. Persistent public data stays in the repository. Deleted media may remain in Git history. No owner token or password is stored in the website. The browser's Supabase session is held in memory and ends on sign-out, reload, or inactivity; authentication sessions are also subject to expiration.

## Development

Node.js 22+, npm ci, npm test, npm run dev, npm run build. The build preserves docs/portfolio.json and media files. GitHub Pages is configured to publish via GitHub Actions. Local security tests mock Supabase and GitHub; deploy and exercise the real backend before switching the live editor.
