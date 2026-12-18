// Run before launch: npm run launch-check
// Lists anything still holding example data.
import { readFileSync } from 'node:fs';
const read = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url)));
const site = read('data/site.json'), stems = read('data/stems.json');
const problems = [];
for (const k of ['whatsapp', 'email', 'tiktok']) if (!String(site[k] || '').trim()) problems.push(`data/site.json: "${k}" is empty (that channel is hidden on the site)`);
for (const s of stems.songs) {
  if (s.placeholder) problems.push(`data/stems.json: "${s.title}" by ${s.artist} is an example entry`);
  if (!s.cover && !s.youtubeId) problems.push(`data/stems.json: "${s.title}" has no cover or youtubeId (shows a cloth tile instead of artwork)`);
}
if (problems.length) { console.log('Not launch-ready yet:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('Launch check passed.');
