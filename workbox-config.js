module.exports = {
  globDirectory: 'public/',
  globPatterns: [
    '**/*.{html,css,js,json,webmanifest,ico,png,svg,xml,txt}',
    '**/index.html'
  ],
  swSrc: 'src/sw.js',
  swDest: 'public/sw.js',
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
  manifestTransforms: [
    (manifest) => {
      const version = Date.now();
      return {
        manifest: manifest.map(entry => ({
          ...entry,
          url: entry.url + (entry.url.includes('.') ? `?v=${version}` : ''),
        })),
        warnings: [],
      };
    },
  ],
};