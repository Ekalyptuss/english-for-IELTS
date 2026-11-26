import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pythonCommand } from './python.ts';

const result = spawnSync(pythonCommand, [
  fileURLToPath(new URL('../scripts/transcribe.py', import.meta.url)), ...process.argv.slice(2),
], { stdio: 'inherit', windowsHide: true });
if (result.error) console.error(result.error);
process.exitCode = result.status ?? 1;
