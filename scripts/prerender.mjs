// Writes the first screen into dist/index.html so it paints before the JavaScript arrives.
import { readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { build } from 'vite';

process.env.NODE_ENV = 'production'; // before React loads
const { createElement } = await import('react');
const { renderToString } = await import('react-dom/server');

await build({
  logLevel: 'warn',
  build: { ssr: 'index.tsx', outDir: 'dist-ssr', copyPublicDir: false, rollupOptions: { output: { entryFileNames: 'app.mjs' } } },
});
const { Root } = await import('../dist-ssr/app.mjs');
const css = readdirSync('dist/assets').find((file) => file.endsWith('.css'));
let html = readFileSync('dist/index.html', 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${readFileSync(`dist/assets/${css}`, 'utf8')}</style>`);
html = html.replace('<!--app-->', () => renderToString(createElement(Root)));
writeFileSync('dist/index.html', html);
rmSync('dist-ssr', { recursive: true });
