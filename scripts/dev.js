#!/usr/bin/env node
// LalLal.com — dev server with live reload
// Serves public/, watches content/ + src/ → rebuilds on change

import serveHandler from 'serve-handler';
import { createServer } from 'http';
import { watch } from 'chokidar';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = process.env.PORT || 3000;

let buildProcess = null;
let isBuilding = false;

function runBuild() {
  return new Promise((resolve, reject) => {
    if (isBuilding) return resolve();
    isBuilding = true;
    console.log('🔨 Rebuilding...');

    buildProcess = spawn('npm', ['run', 'build'], {
      cwd: ROOT,
      stdio: 'inherit',
      shell: true,
    });

    buildProcess.on('close', (code) => {
      isBuilding = false;
      if (code === 0) {
        console.log('✅ Rebuild complete');
        resolve();
      } else {
        console.error('❌ Build failed');
        reject(new Error(`Build exited with code ${code}`));
      }
    });

    buildProcess.on('error', (err) => {
      isBuilding = false;
      reject(err);
    });
  });
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const debouncedBuild = debounce(runBuild, 300);

async function main() {
  await runBuild();

  const watcher = watch([
    path.join(ROOT, 'content'),
    path.join(ROOT, 'src'),
  ], {
    ignored: /node_modules|\.git|public/,
    ignoreInitial: true,
  });

  watcher.on('all', (event, filePath) => {
    console.log(`📝 ${event}: ${path.relative(ROOT, filePath)}`);
    debouncedBuild();
  });

  const server = createServer((req, res) => serveHandler(req, res, { public: PUBLIC_DIR }));

  server.listen(PORT, () => {
    console.log(`🚀 Dev server running at http://localhost:${PORT}`);
    console.log(`📁 Serving: ${PUBLIC_DIR}`);
    console.log(`👀 Watching: content/, src/`);
    console.log(`⏹  Press Ctrl+C to stop`);
  });

  process.on('SIGINT', () => {
    console.log('\n👋 Shutting down...');
    watcher.close();
    server.close();
    process.exit(0);
  });
}

main().catch(err => {
  console.error('❌ Dev server error:', err);
  process.exit(1);
});