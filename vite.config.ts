import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/** ビルドでできたファイルの一覧を src/offline/sw.js に書きこみ、sw.js として出す */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // 1つでも 取れないと オフラインの準備が 失敗するので、.DS_Store などは のぞく
      const fixed = readdirSync('public').filter((f) => !f.startsWith('.'));
      const files = ['./', ...fixed, ...Object.keys(bundle).filter((f) => f !== 'index.html')].sort();
      const hash = createHash('sha256').update(files.join('\n'));
      // index.html と public は 名前が変わらないので、中身も 版の番号に ふくめる
      const page = bundle['index.html'];
      if (page?.type === 'asset') hash.update(page.source);
      for (const f of fixed) hash.update(readFileSync(`public/${f}`));
      const source = readFileSync('src/offline/sw.js', 'utf8');
      hash.update(source);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: source
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace('__FILES__', JSON.stringify(files)),
      });
    },
  };
}

/**
 * このサイトの ファイルだけを 使い、ほかの サイトの プログラムや 通信は ブラウザに 断らせる。
 * 開発サーバーは 画面の入れかえに インラインの script を使うので、ビルドした版にだけ 入れる。
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
      { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head-prepend' },
    ],
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), contentSecurityPolicy(), offline()],
  server: {
    port: 5173,
  },
  test: {
    environment: 'node',
  },
});
