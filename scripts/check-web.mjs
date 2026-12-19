import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

// A static page can look complete even when Expo's startup scripts are missing.
const prefix = process.env.GITHUB_PAGES === 'true' ? '/anestesiahelppi/' : '/';
for (const page of [
  'index',
  'saved',
  'calculator',
  'settings',
  'weight-card',
  'resuscitation',
  'emergencies',
]) {
  const html = await readFile(join('dist', page + '.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)];
  if (!scripts.length)
    throw new Error(`Missing startup scripts in ${page}.html`);
  for (const [, url] of scripts) {
    if (!url.startsWith(prefix))
      throw new Error(`Unexpected script URL in ${page}.html: ${url}`);
    await access(join('dist', url.slice(prefix.length)));
  }
}
