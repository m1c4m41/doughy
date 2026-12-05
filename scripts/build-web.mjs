// Builds the PWA into dist/ and adds the install/offline tags Expo doesn't add itself.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
execSync('npx expo export --platform web --output-dir dist', { stdio: 'inherit' });

const file = 'dist/index.html';
let html = readFileSync(file, 'utf8');

const head = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&display=swap" rel="stylesheet">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="doughy">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#FBF3E6">`;
const body = `
<script>
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
</script>`;

if (!html.includes('</head>') || !html.includes('</body>')) {
  throw new Error('Unexpected index.html shape; cannot inject PWA tags');
}
html = html.replace('</head>', `${head}\n</head>`).replace('</body>', `${body}\n</body>`);
// Make the page fill the screen under the iPhone notch.
html = html.replace(/(<meta name="viewport" content="[^"]*)"/, '$1, viewport-fit=cover"');
writeFileSync(file, html);
// GitHub Pages runs Jekyll, which would drop the _expo folder without this marker.
writeFileSync('dist/.nojekyll', '');
console.log('PWA ready in dist/');
