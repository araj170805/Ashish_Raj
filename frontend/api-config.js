window.PORTFOLIO_API_BASE_URL = CONFIG.apiBaseUrl || '';

window.portfolioApiUrl = function (path) {
  const base = window.PORTFOLIO_API_BASE_URL.replace(/\/+$/, '');
  const route = path.replace(/^\/+/, '');
  return `${base}/${route}`;
};
