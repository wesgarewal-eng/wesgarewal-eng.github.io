/* Your public GitHub repositories fill the slider automatically.
   To feature a repository first, add its exact name to PROJECT_ORDER. */

const GITHUB_USERNAME = 'wesgarewal-eng';
const EXCLUDED_REPOSITORIES = ['wesgarewal-eng.github.io'];
const PROJECT_ORDER = ['govee_mcp'];

const fallbackRepositories = [
  {
    name: 'govee_mcp',
    description: 'Use your Govee API to make an MCP that any AI can use.',
    html_url: 'https://github.com/wesgarewal-eng/govee_mcp',
    language: null,
  },
];

const viewport = document.querySelector('#carousel-viewport');
const previousButton = document.querySelector('#previous-slide');
const nextButton = document.querySelector('#next-slide');
const currentLabel = document.querySelector('#slide-current');
const totalLabel = document.querySelector('#slide-total');
const progressBar = document.querySelector('#carousel-progress-bar');

let repositories = fallbackRepositories;
let activeSlide = 0;
let touchStartX = 0;

const twoDigits = (number) => String(number).padStart(2, '0');
const threeDigits = (number) => String(number).padStart(3, '0');

function escapeHTML(value = '') {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  })[character]);
}

function repositoryInitials(name) {
  const parts = name.split(/[-_.\s]+/).filter(Boolean);
  const initials = parts.length > 1
    ? parts.slice(0, 2).map((part) => part[0])
    : name.slice(0, 2);
  return escapeHTML(initials.toLowerCase());
}

function slideTemplate(repository, index, total) {
  const name = escapeHTML(repository.name);
  const description = escapeHTML(repository.description || 'A new experiment. More details are available on GitHub.');
  const url = escapeHTML(repository.html_url);
  const language = escapeHTML(repository.language || 'Experiment');
  const isHidden = index !== activeSlide;

  return `
    <article class="project-slide" aria-label="Repository ${index + 1} of ${total}" ${isHidden ? 'hidden' : ''}>
      <a class="project-art art-variant-${index % 4}" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Open ${name} on GitHub (opens in a new tab)">
        <div class="art-top"><span>PUBLIC REPOSITORY</span><span>${threeDigits(index + 1)}</span></div>
        <div class="art-grid" aria-hidden="true"></div>
        <div class="repo-glyph" aria-hidden="true"><span>${repositoryInitials(repository.name)[0] || ''}</span><span>${repositoryInitials(repository.name)[1] || ''}</span></div>
        <div class="art-bottom"><span>${name}</span><span aria-hidden="true">↗</span></div>
      </a>
      <div class="project-info">
        <div><h3>${name}</h3><p>${description}</p></div>
        <span class="project-language">${language}</span>
      </div>
    </article>`;
}

function renderCarousel() {
  viewport.innerHTML = repositories.map((repository, index) =>
    slideTemplate(repository, index, repositories.length)
  ).join('');

  const multipleSlides = repositories.length > 1;
  previousButton.disabled = !multipleSlides;
  nextButton.disabled = !multipleSlides;
  currentLabel.textContent = twoDigits(activeSlide + 1);
  totalLabel.textContent = twoDigits(repositories.length);
  progressBar.style.width = `${((activeSlide + 1) / repositories.length) * 100}%`;
  viewport.setAttribute('aria-busy', 'false');
}

function showSlide(nextIndex) {
  if (repositories.length < 2) return;
  activeSlide = (nextIndex + repositories.length) % repositories.length;
  renderCarousel();
}

previousButton.addEventListener('click', () => showSlide(activeSlide - 1));
nextButton.addEventListener('click', () => showSlide(activeSlide + 1));

viewport.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showSlide(activeSlide - 1);
  if (event.key === 'ArrowRight') showSlide(activeSlide + 1);
});

viewport.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

viewport.addEventListener('touchend', (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) < 45) return;
  showSlide(activeSlide + (distance < 0 ? 1 : -1));
}, { passive: true });

async function loadRepositories() {
  viewport.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);

    const publicRepositories = (await response.json()).filter((repository) =>
      !repository.fork && !EXCLUDED_REPOSITORIES.includes(repository.name)
    );

    publicRepositories.sort((a, b) => {
      const aPosition = PROJECT_ORDER.indexOf(a.name);
      const bPosition = PROJECT_ORDER.indexOf(b.name);
      if (aPosition !== -1 || bPosition !== -1) {
        if (aPosition === -1) return 1;
        if (bPosition === -1) return -1;
        return aPosition - bPosition;
      }
      return new Date(b.updated_at) - new Date(a.updated_at);
    });

    if (publicRepositories.length) repositories = publicRepositories;
  } catch (error) {
    console.info('Using the saved project list. GitHub could not be reached.', error);
  }
  activeSlide = 0;
  renderCarousel();
}

renderCarousel();
loadRepositories();
