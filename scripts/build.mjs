import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const client = path.join(dist, 'client');
const server = path.join(dist, 'server');

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(client, 'assets'), { recursive: true });
await mkdir(server, { recursive: true });

await Promise.all([
  cp(path.join(root, 'index.html'), path.join(client, 'index.html')),
  cp(path.join(root, 'datbihgah.mp3'), path.join(client, 'datbihgah.mp3')),
  cp(path.join(root, 'assets', 'gah-radio.png'), path.join(client, 'assets', 'gah-radio.png')),
  cp(path.join(root, 'assets', 'gah-radio.webp'), path.join(client, 'assets', 'gah-radio.webp'))
]);

const worker = `export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || request.method !== 'GET') return response;
    const url = new URL(request.url);
    url.pathname = '/index.html';
    return env.ASSETS.fetch(new Request(url, request));
  }
};
`;

await writeFile(path.join(server, 'index.js'), worker, 'utf8');

const html = await readFile(path.join(client, 'index.html'), 'utf8');
if (!html.includes('datbihgah.mp3') || !html.includes('assets/gah-radio.webp')) {
  throw new Error('Build verification failed: required site assets are not referenced.');
}

console.log('Built Gah Radio for deployment.');
