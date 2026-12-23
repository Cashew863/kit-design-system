// Apply the saved theme before the first paint, including under the local server's CSP.
try {
  if (localStorage.getItem('ds-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch {}
