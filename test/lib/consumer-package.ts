import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { extractSync } from 'tar';

export function installPackedPackage(source: string, destination: string, archiveDirectory: string): void {
  const npmCli = process.env.npm_execpath;
  if (!npmCli) throw new Error('Run consumer checks through npm.');
  const packed = spawnSync(process.execPath, [npmCli, 'pack', source, '--json', '--ignore-scripts', '--pack-destination', archiveDirectory], { encoding: 'utf8' });
  if (packed.error) throw packed.error;
  if (packed.status !== 0) throw new Error(`Consumer packing failed: ${packed.stderr}`);
  const output: unknown = JSON.parse(packed.stdout);
  const entries = Array.isArray(output) ? output : Object.values(output as Record<string, unknown>);
  if (entries.length !== 1 || typeof (entries[0] as { filename?: unknown })?.filename !== 'string') throw new Error('Expected one packed consumer package.');
  const filename = (entries[0] as { filename: string }).filename;
  if (basename(filename) !== filename) throw new Error('Invalid packed package filename.');
  mkdirSync(destination, { recursive: true });
  extractSync({ file: join(archiveDirectory, filename), cwd: destination, strip: 1 });
}
