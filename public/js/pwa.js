/* Lets Pipkin install to a home screen and open without a connection. */
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
