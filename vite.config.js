import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// monta o arquivo que faz o site abrir sem internet, com a lista exata do que guardar
const offline = () => ({ name: 'offline', apply: 'build', generateBundle(_, pacote) {
  const lista = ['./', './icone.svg', './icone-180.png', './icone-512.png', './site.webmanifest', ...Object.keys(pacote).filter((k) => k !== 'index.html').map((k) => './' + k)];
  const fonte = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8'), versao = createHash('md5').update(fonte + lista.join() + (pacote['index.html']?.source || '')).digest('hex').slice(0, 10);
  this.emitFile({ type: 'asset', fileName: 'sw.js', source: fonte.replace('__VERSAO__', versao).replace('__ARQUIVOS__', JSON.stringify(lista)) });
} });
// base relativa: o site funciona em usuario.github.io/qualquer-nome sem mudar nada
export default defineConfig({ base: './', plugins: [preact(), offline()], build: { target: 'es2021' } });
