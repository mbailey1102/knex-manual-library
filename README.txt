K'NEX MANUAL LIBRARY — PWA

WHAT THIS IS
A small offline-capable web app for storing and viewing your SingleFile HTML manuals.
Imported manuals are stored in this browser on this iPad using IndexedDB. They are not
uploaded to GitHub or any server.

IMPORTANT
- The app must first be opened from its HTTPS GitHub Pages address in Safari.
- Then use Share > Add to Home Screen.
- Open the home-screen icon once while online so the app shell can be cached.
- After that, the app shell works offline. Imported manuals stay in local browser storage.
- Do not clear Safari website data for this site or delete the home-screen app if you
  want to preserve the locally stored manuals. Keep backup copies of the original HTML files.
- This is a first version. Test it with one manual before importing the whole collection.

PUBLISHING WITH GITHUB PAGES
1. Sign in or create a free account at https://github.com
2. Create a new repository, e.g. knex-manual-library.
3. Choose Public, and create the repository.
4. Upload ALL files from this folder (index.html, app.js, styles.css, manifest.json,
   sw.js, icon.svg) to the repository root.
5. In the repository, open Settings > Pages.
6. Under Build and deployment, choose "Deploy from a branch".
7. Choose branch "main" and folder "/ (root)", then Save.
8. Wait for GitHub Pages to publish. It will show a URL ending in github.io.
9. Open that URL in Safari on your iPad.
10. Tap Share > Add to Home Screen > Add.
11. Open the new home-screen icon once while online.
12. Import one HTML manual and test it. If it works, import the rest.

NO DOMAIN OR PAID PLAN IS REQUIRED.
