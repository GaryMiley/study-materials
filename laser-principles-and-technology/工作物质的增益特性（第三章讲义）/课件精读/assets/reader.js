const pageMap = JSON.parse(document.querySelector('#page-map').textContent);
const sidebar = document.querySelector('.sidebar');
const menuToggle = document.querySelector('#menu-toggle');
const pageForm = document.querySelector('#page-form');
const pageInput = document.querySelector('#page-number');
const searchForm = document.querySelector('#search-form');
const keyword = document.querySelector('#keyword');
const resultList = document.querySelector('#search-results');
const searchStatus = document.querySelector('#search-status');
const locationLabel = document.querySelector('#current-location');
const navLinks = [...document.querySelectorAll('nav a')];
const chapters = [...document.querySelectorAll('article section')];
const searchable = [...document.querySelectorAll('.reading-unit, .answer')].map(unit => {
  const copy = unit.cloneNode(true);
  copy.querySelectorAll('.katex-mathml').forEach(node => node.remove());
  const title = unit.querySelector('h3,summary').textContent;
  const original = copy.textContent.trim().replace(/\s+/g, ' ');
  return {id: unit.id, title, original, normalized: original.toLocaleLowerCase()};
});

function setMenu(open) {
  sidebar.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle.addEventListener('click', () => setMenu(!sidebar.classList.contains('is-open')));
sidebar.addEventListener('keydown', event => {
  if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

function jumpTo(id, requestedPage) {
  const target = document.getElementById(id);
  if (target instanceof HTMLDetailsElement) target.open = true;
  setMenu(false);
  const hash = '#' + id;
  if (window.location.hash !== hash) history.pushState(null, '', hash);
  target.scrollIntoView();
  const focus = target.querySelector('h3,summary') || target;
  if (!focus.matches('summary')) focus.setAttribute('tabindex', '-1');
  focus.focus({preventScroll: true});
  if (requestedPage) pageInput.value = requestedPage;
  updateLocation();
}

pageForm.addEventListener('submit', event => {
  event.preventDefault();
  const page = pageInput.valueAsNumber;
  if (pageMap[page]) jumpTo(pageMap[page], page);
});

function runSearch() {
  const query = keyword.value.trim().toLocaleLowerCase();
  resultList.replaceChildren();
  resultList.hidden = true;
  searchStatus.textContent = '';
  if (!query) return;
  const terms = query.split(/\s+/);
  const matches = searchable.filter(item => terms.every(term => item.normalized.includes(term)));
  searchStatus.textContent = matches.length ? '找到 ' + matches.length + ' 处' : '未找到，试试其他关键词。';
  for (const match of matches) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + match.id;
    link.textContent = match.title;
    item.append(link);
    if (!match.id.startsWith('a')) {
      const index = match.normalized.indexOf(terms[0]);
      const start = Math.max(0, index - 15);
      const end = Math.min(match.original.length, index + terms[0].length + 24);
      const snippet = document.createElement('small');
      const mark = document.createElement('mark');
      mark.textContent = match.original.slice(index, index + terms[0].length);
      snippet.append((start ? '…' : '') + match.original.slice(start, index), mark,
        match.original.slice(index + terms[0].length, end) + (end < match.original.length ? '…' : ''));
      item.append(snippet);
    }
    resultList.append(item);
  }
  resultList.hidden = !matches.length;
}

searchForm.addEventListener('submit', event => { event.preventDefault(); runSearch(); });
keyword.addEventListener('input', runSearch);
sidebar.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  jumpTo(link.hash.slice(1));
});

function updateLocation() {
  const threshold = locationLabel.getBoundingClientRect().bottom + 36;
  let current = chapters[0];
  for (const section of chapters) {
    if (section.getBoundingClientRect().top <= threshold) current = section;
    else break;
  }
  const heading = current.querySelector('h2');
  const label = current.dataset.pages || heading.textContent;
  if (locationLabel.textContent !== label) locationLabel.textContent = label;
  for (const link of navLinks) {
    if (link.hash === '#' + heading.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let scrollFrame = 0;
window.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; updateLocation(); });
}, {passive: true});
window.addEventListener('resize', updateLocation);
function openLinkedAnswer() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
  updateLocation();
}
window.addEventListener('hashchange', openLinkedAnswer);
openLinkedAnswer();
