import { spawn } from 'node:child_process';
import { startServer } from './index.js';

await startServer(3001);

const vite = spawn('npx', ['vite', '--port', '5173'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

vite.on('exit', (code) => {
  process.exit(code ?? 0);
});

process.on('SIGINT', () => {
  vite.kill('SIGINT');
  process.exit(0);
});
