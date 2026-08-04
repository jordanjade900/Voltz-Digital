import {mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const distDir = path.join(rootDir, 'dist');
const serverEntry = path.join(rootDir, 'dist-server', 'entry-server.js');
const template = await readFile(path.join(distDir, 'index.html'), 'utf8');
const {render, indexableRoutes} = await import(pathToFileURL(serverEntry).href);

const renderPaths = [...indexableRoutes.map((route) => route.path), '/404.html'];

for (const routePath of renderPaths) {
  const {html, head} = render(routePath);
  const page = template
    .replace('<!--app-head-->', head)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);

  if (routePath === '/') {
    await writeFile(path.join(distDir, 'index.html'), page);
    continue;
  }

  if (routePath.endsWith('.html')) {
    await writeFile(path.join(distDir, routePath.slice(1)), page);
    continue;
  }

  const targetDir = path.join(distDir, routePath.slice(1));
  await mkdir(targetDir, {recursive: true});
  await writeFile(path.join(targetDir, 'index.html'), page);
}

await rm(path.join(rootDir, 'dist-server'), {recursive: true, force: true});
