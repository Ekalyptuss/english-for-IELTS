import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const projectPython = fileURLToPath(new URL('../.venv/Scripts/python.exe', import.meta.url));
export const pythonCommand = process.env.PYTHON ?? (existsSync(projectPython) ? projectPython : 'python');
