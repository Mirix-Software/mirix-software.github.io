// Builds the site into dist/. No dependencies: node build.js
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { COLORS, face } from './src/shapes.js';
import en from './texts/en.js';
import ru from './texts/ru.js';

const SITE = 'https://mirix.tv', GITHUB = 'https://github.com/Mirix-Software';
const CHROME = 'https://chromewebstore.google.com/detail/njhpmakeekhpmkfidipcoapgofhbjpod';
const FIREFOX = 'https://addons.mozilla.org/firefox/addon/mirix-together/';
const DOWNLOAD = await latestCleaner();
/** The same page in both languages. Russian lives at the root. */
const PAGES = { home: '', together: 'together/', cleaner: 'cleaner/' };
const LANGUAGES = [ru, en];

const read = (file) => readFileSync(file, 'utf8');
const path = (text, page) => `/${text.language === 'ru' ? '' : 'en/'}${PAGES[page]}`;
const escape = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = (html) => html.replace(/<[^>]+>/g, '');
const versioned = (file) => `/${file}?v=${createHash('sha256').update(readFileSync(`src/${file}`)).digest('hex').slice(0, 8)}`;

const style = read('src/style.css').replace(/\s*\n\s*/g, ' ');
const logo = read('src/logo.svg').trim();
const FLAKE = '<svg viewBox="-12 -12 24 24" aria-hidden="true">' + [0, 60, 120].map((angle) => `<rect x="-2" y="-11" width="4" height="22" rx="2" transform="rotate(${angle})"/>`).join('') + '</svg>';
const PROGRAMS = {
  together: { name: 'Mirix Together', eyes: ['play', 'back', COLORS.amber] },
  cleaner: { name: 'Mirix Cleaner', eyes: ['i', 'spark', COLORS.lime] }
};

/** The disk image of the latest release. Without an answer the buttons open the page of releases. */
async function latestCleaner() {
  const token = process.env.GITHUB_TOKEN;
  try {
    const response = await fetch('https://api.github.com/repos/Mirix-Software/mirix-cleaner/releases/latest', token ? { headers: { authorization: `Bearer ${token}` } } : {});
    const { tag_name: tag, assets } = await response.json();
    return { url: assets.find(({ name }) => name.endsWith('.dmg')).browser_download_url, version: tag.replace(/^v/, '') };
  } catch (error) {
    console.warn(`the latest release is unknown, ${error.message}`);
    return { url: `${GITHUB}/mirix-cleaner/releases/latest` };
  }
}

/** A picture of a program. In the season it wears the New Year look. */
function shot(name, alt, [width, height], attributes = '') {
  const image = (file, className) => `<img class="${className}" src="/images/${file}.webp" width="${width}" height="${height}" alt="${escape(alt)}" ${attributes}>`;
  return `<div class="shot">${image(name, 'usual')}${image(`${name}-winter`, 'festive')}</div>`;
}

const drawFace = (program) => `<svg class="face" viewBox="0 -4 100 104" aria-hidden="true">${face(...PROGRAMS[program].eyes)}</svg>`;

function home(text) {
  const tile = (program, button, picture) => `<div class="slot"><section class="tile ${program}">
    ${drawFace(program)}
    <div class="about">
      <h2><a href="${path(text, program)}">${PROGRAMS[program].name}</a></h2>
      <p>${text.home[program].line}</p>
      ${button}
    </div>
    <a class="picture" href="${path(text, program)}" aria-label="${PROGRAMS[program].name}">${picture}</a>
  </section></div>`;
  return `<main class="wrap tiles">
    ${tile('together', `<a class="button" data-store href="${path(text, 'together')}">${text.home.together.button}</a>`, shot(`together-${text.language}`, text.home.together.picture, [1180, 915]))}
    ${tile('cleaner', `<a class="button" data-download href="${DOWNLOAD.url}">${text.home.cleaner.button}</a>`, shot('cleaner', text.home.cleaner.picture, [1600, 1256]))}
    <div class="tree-place" data-tree></div><div class="pile-place" data-pile></div>
  </main>`;
}

const table = ({ heading, columns, rows, note }) => `<section class="text">
    <h2>${heading}</h2>
    <table><thead><tr>${columns.map((column) => `<th scope="col">${column}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name, value]) => `<tr><th scope="row">${name}</th><td>${value}</td></tr>`).join('')}</tbody></table>
    <p>${note}</p>
  </section>`;

const questions = (text, page) => `<section class="text">
    <h2>${text.questions}</h2>
    ${text[page].faq.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('\n    ')}
  </section>`;

function program(text, page, { buttons, picture, body }) {
  const words = text[page], other = page === 'together' ? 'cleaner' : 'together';
  return `<main class="wrap">
    <div class="tiles single"><div class="slot"><section class="tile ${page}">
      ${drawFace(page)}
      <div class="about">
        <h1>${PROGRAMS[page].name}</h1>
        <p>${words.line}</p>
        <div class="buttons">${buttons}</div>
        <p class="note">${words.note}</p>
      </div>
      ${picture}
    </section></div><div class="tree-place" data-tree></div><div class="pile-place" data-pile></div></div>
    ${body}
    ${questions(text, page)}
    <a class="other ${other}" href="${path(text, other)}">${drawFace(other)}<span><b>${PROGRAMS[other].name}</b>${text.home[other].line}</span></a>
  </main>`;
}

const parts = (text, page, [width, height]) => `<div class="parts ${page}-parts">${text[page].parts.map(([image, heading, line, alt]) => `
    <section><img src="/images/${image}.webp" width="${width}" height="${height}" alt="${escape(alt)}" loading="lazy"><div class="text"><h2>${heading}</h2><p>${line}</p></div></section>`).join('')}
  </div>`;

const together = (text) => program(text, 'together', {
  buttons: `<a class="button" href="${CHROME}">${text.together.chrome}</a><a class="button second" href="${FIREFOX}">${text.together.firefox}</a>`,
  picture: shot(`together-wide-${text.language}`, text.home.together.picture, [1792, 1056], 'fetchpriority="high"'),
  body: `${parts(text, 'together', [1280, 800])}
    <section class="text"><h2>${text.together.start.heading}</h2><ol>${text.together.start.steps.map((step) => `<li>${step}</li>`).join('')}</ol></section>
    ${table(text.together.sites)}`
});

const cleaner = (text) => program(text, 'cleaner', {
  buttons: `<a class="button" href="${DOWNLOAD.url}">${text.cleaner.button}</a>`,
  picture: shot('cleaner', text.home.cleaner.picture, [1600, 1256], 'fetchpriority="high"'),
  body: `${parts(text, 'cleaner', [1400, 1099])}
    ${table(text.cleaner.finds)}`
});

/** Search engines let the owner of these tags into their consoles. */
function owners() {
  const { GOOGLE, BING, YANDEX } = process.env;
  return [['google-site-verification', GOOGLE], ['msvalidate.01', BING], ['yandex-verification', YANDEX]]
    .filter(([, key]) => key).map(([name, key]) => `<meta name="${name}" content="${escape(key)}">`).join('');
}

/** What search engines read about a page. */
function facts(text, page) {
  const studio = { '@type': 'Organization', '@id': `${SITE}/#studio`, name: 'Mirix Software', url: `${SITE}/`, logo: `${SITE}/icon-512.png`, sameAs: [GITHUB] };
  const application = (id, more) => ({
    '@type': 'SoftwareApplication', '@id': `${SITE}/${PAGES[id]}#program`, name: PROGRAMS[id].name, description: text[id].description, url: SITE + path(text, id),
    image: `${SITE}/icon-${id}.png`, author: { '@id': `${SITE}/#studio` }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isAccessibleForFree: true, license: 'https://www.gnu.org/licenses/gpl-3.0.html', ...more
  });
  const programs = {
    together: application('together', { applicationCategory: 'BrowserApplication', operatingSystem: 'Chrome, Firefox', installUrl: CHROME, sameAs: [CHROME, FIREFOX, `${GITHUB}/mirix-together`] }),
    cleaner: application('cleaner', { applicationCategory: 'UtilitiesApplication', operatingSystem: 'macOS 14', downloadUrl: DOWNLOAD.url, softwareVersion: DOWNLOAD.version, sameAs: [`${GITHUB}/mirix-cleaner`] })
  };
  const graph = page === 'home'
    ? [studio, { '@type': 'WebSite', name: 'Mirix', url: SITE + path(text, 'home'), inLanguage: text.language, publisher: { '@id': `${SITE}/#studio` } }, programs.together, programs.cleaner]
    : [studio, programs[page], {
      '@type': 'FAQPage', inLanguage: text.language,
      mainEntity: text[page].faq.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: plain(answer) } }))
    }, {
      '@type': 'BreadcrumbList',
      itemListElement: [['Mirix', 'home'], [PROGRAMS[page].name, page]].map(([name, target], index) => ({ '@type': 'ListItem', position: index + 1, name, item: SITE + path(text, target) }))
    }];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function layout(text, page, content) {
  const { title, description } = text[page], url = SITE + path(text, page), other = LANGUAGES.find((language) => language !== text);
  const links = LANGUAGES.map((language) => `<link rel="alternate" hreflang="${language.language}" href="${SITE}${path(language, page)}">`).join('');
  const picture = `${SITE}/images/link-${page}-${text.language}.jpg`;
  const alphabet = text.language === 'ru' ? ['cyrillic', 'latin'] : ['latin'];
  const mark = page === 'home' ? `<h1 class="logo">${logo}<span class="unseen">${text.home.heading}</span></h1>` : `<a class="logo" href="${path(text, 'home')}" aria-label="Mirix">${logo}</a>`;
  return `<!doctype html>
<html lang="${text.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">${links}<link rel="alternate" hreflang="x-default" href="${SITE}${path(en, page)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Mirix"><meta property="og:locale" content="${text.locale}">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${picture}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${COLORS.night}">${page === 'home' ? owners() : ''}
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="icon" href="/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/icon-180.png">
${alphabet.map((name) => `<link rel="preload" href="/fonts/nunito-${name}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<style>${style}</style>
<script>${read('src/season.js').trim()}</script>
<script type="application/ld+json">${facts(text, page)}</script>
</head>
<body>
<header class="wrap">
  ${mark}
  <nav><a href="${path(text, 'together')}">Together</a><a href="${path(text, 'cleaner')}">Cleaner</a><a href="${GITHUB}">GitHub</a><a href="${path(other, page)}" lang="${other.language}" hreflang="${other.language}" title="${text.switchLabel}">${text.switchTo}</a><button class="snow-switch" type="button" aria-pressed="true" title="${text.snow}">${FLAKE}</button></nav>
</header>
${content}
<footer class="wrap"><p>${text.footer}</p><nav><a href="${GITHUB}/mirix-together">Mirix Together</a><a href="${GITHUB}/mirix-cleaner">Mirix Cleaner</a><a href="${GITHUB}/mirix-together/blob/main/${text.privacyFile}">${text.privacy}</a></nav></footer>
<script type="module" src="${versioned('site.js')}"></script>
</body>
</html>
`;
}

/** The page of a wrong address is one for both languages. */
const missing = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${en.missing.title}</title><link rel="icon" href="/icon.svg" type="image/svg+xml"><style>${style}</style></head>
<body class="missing"><main><a class="logo" href="/" aria-label="Mirix">${logo}</a>${LANGUAGES.map((text) => `<p lang="${text.language}">${text.missing.line} <a href="${path(text, 'home')}">${text.missing.button}</a></p>`).join('')}</main></body></html>
`;

/** The day of the last commit that could change the pages of a language. */
const lastChange = (text) => execFileSync('git', ['log', '-1', '--format=%cs', '--', 'build.js', `texts/${text.language}.js`, 'static/images'], { encoding: 'utf8' }).trim();

function sitemap() {
  const entries = Object.keys(PAGES).flatMap((page) => LANGUAGES.map((text) => `<url><loc>${SITE}${path(text, page)}</loc><lastmod>${lastChange(text)}</lastmod>${
    LANGUAGES.map((language) => `<xhtml:link rel="alternate" hreflang="${language.language}" href="${SITE}${path(language, page)}"/>`).join('')}</url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
}

rmSync('dist', { recursive: true, force: true });
cpSync('static', 'dist', { recursive: true });
for (const file of ['site.js', 'winter.js', 'snow.js', 'shapes.js']) cpSync(`src/${file}`, `dist/${file}`);
const contents = { home, together, cleaner };
for (const text of LANGUAGES) {
  for (const page of Object.keys(PAGES)) {
    mkdirSync(`dist${path(text, page)}`, { recursive: true });
    writeFileSync(`dist${path(text, page)}index.html`, layout(text, page, contents[page](text)));
  }
}
writeFileSync('dist/404.html', missing());
writeFileSync('dist/sitemap.xml', sitemap());
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${LANGUAGES.length * Object.keys(PAGES).length} pages in dist/, Mirix Cleaner ${DOWNLOAD.version ?? 'without a version'}`);
