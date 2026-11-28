// HomeLedger — routing.
//
// main.js reads the hash in the address bar and draws the matching page.
// Every section is one hash route, so every page is reached by a link and
// the back button works. Unknown routes fall back to the dashboard.

const ROUTES = {
  '': renderDashboard,
  '/': renderDashboard,
  '/planner': renderPlanner,
  '/transactions': renderTransactions,
  '/goals': renderGoals,
  '/calculator': renderCalculator,
  '/guide': renderGuide,
};

function currentRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1);
  return ROUTES[path] ? path : '/';
}

function render() {
  const path = currentRoute();
  const page = ROUTES[path] || renderDashboard;
  document.querySelectorAll('header nav a').forEach((a) => {
    const href = a.getAttribute('href');
    const route = href ? href.slice(1) : '/';
    a.classList.toggle('active', route === path || (route === '/' && path === ''));
  });
  page();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
document.addEventListener('DOMContentLoaded', render);
