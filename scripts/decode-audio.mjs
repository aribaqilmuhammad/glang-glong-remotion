// Voiceover files are stored in the repo as base64 text (*.mp3.b64) so the
// project can be pushed as text files. This script restores the .mp3 files
// into public/audio before previewing, rendering, or bundling the Studio.
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const audioDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'audio');

for (const name of readdirSync(audioDir)) {
  if (!name.endsWith('.mp3.b64')) continue;
  const base64 = readFileSync(join(audioDir, name), 'utf8').replace(/\s/g, '');
  const target = join(audioDir, name.slice(0, -'.b64'.length));
  writeFileSync(target, Buffer.from(base64, 'base64'));
  console.log(`decoded ${name}`);
}
