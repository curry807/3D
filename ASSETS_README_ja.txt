# Manekin PWA 本番アセット

このセットには、PWAの本番運用に必要な最小アセットが含まれます。

- `manifest.json`：インストール可能性に必要。icons(192/512)とmaskable版を含む。
- `sw.js`：Service Worker。プリキャッシュ＋ランタイムキャッシュ（glTF/.bin は Cache First、JSON は Stale-While-Revalidate）。
- `offline.html`：オフライン時のフォールバックページ。
- `icons/`：アプリアイコン（any/maskable）。
- `images/splash-ios/`：iOS用スプラッシュ例（主要解像度）。
- `head_pwa_snippet.html`：`<head>`に差し込むべきメタ/リンクのスニペット。

## 導入手順
1. 本番公開ディレクトリのルートに `manifest.json` と `sw.js`、`offline.html` を配置。
2. 既存の `multi_view.html` の `<head>` に `head_pwa_snippet.html` の内容を貼り付け。
3. `multi_view.js` にて Service Worker 登録（例）：

```js
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}
```

4. HTTPSで配信し、Chrome DevToolsのApplicationパネルでManifest/Service Worker/Cacheを確認。

## 注意事項
- iOSスプラッシュは機種ごとに指定が必要です。追加端末の画像生成は別途ご相談ください。
- キャッシュ件数制限は簡易です。必要に応じて Workbox への移行をご検討ください。

