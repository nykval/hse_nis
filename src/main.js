(() => {
const { cards, profiles, profileNames, cityLabels, userStageLabels, verticalLabels, rankedCards, scoreCard } = window.feedData;
const { interestPicker, bindInterestPicker } = window.profileUI;
const {icon,enhanceSelects} = window.appUI;

let profile = structuredClone(profiles[0]);
let activeProfileId = profiles[0].id;

const app = document.querySelector('#app');

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function phone(kind) {
  const personalized = kind === 'personalized';
  return `
    <div class="phone-column">
      <div class="phone-caption">
        <span class="caption-icon ${personalized ? 'caption-icon--purple' : ''}">${icon(personalized ? 'magic-wand' : 'list')}</span>
        <div class="caption-title">${personalized ? 'Для пользователя' : 'Без персонализации'}</div>
      </div>
      <div class="phone ${personalized ? 'phone--personalized' : ''}">
        <div class="phone-screen">
          <div class="phone-scroll" id="${kind}-feed" aria-label="${personalized ? 'Персонализированная' : 'Статичная'} лента">
            <img class="app-opening" src="./assets/${personalized ? 'IMG_2916' : 'IMG_2915'}.jpg" width="${personalized ? 1169 : 1170}" height="${personalized ? 1865 : 1861}" alt="Стартовый экран приложения: ${personalized ? 'пляж и предложение с кешбэком' : 'отель и предложение со скидкой'}" />
            <img class="app-offers" src="./assets/IMG_2922.jpg" width="1170" height="360" alt="Предложения: скидки на отели и поезда, бонусы за билет на поезд и жильё в Азии" />
            <section class="app-feed-section">
              <div class="cards-area" id="${kind}-cards"></div>
            </section>
          </div>
        </div>
      </div>
    </div>`;
}

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <div class="site-brand" aria-label="Туту и Высшая школа экономики">
        <img class="brand-tutu" src="./assets/tutu-logo.png" alt="Туту" />
        <span class="brand-collaboration" aria-hidden="true">${icon('cross-small')}</span>
        <img class="brand-hse" src="./assets/hse-logo.png" alt="Высшая школа экономики" />
      </div>
    </div>
  </header>
  <div class="page-shell">
    <nav class="workspace-nav" aria-label="Разделы проекта">
      <a href="#comparison" data-view="comparison" aria-current="page">${icon('list')} Лента</a>
      <a href="#cards" data-view="cards">${icon('settings-sliders')} Карточки <span>${cards.length}</span></a>
      <a href="#users" data-view="users">${icon('user')} Пользователи <span>${profiles.length}</span></a>
    </nav>
    <main id="view-comparison" class="workspace">
      <section class="comparison" aria-label="Сравнение лент">
        <h1 class="sr-only">Сравнение лент</h1>
        <div class="phones">${phone('static')}${phone('personalized')}</div>
        <button class="text-button reveal-feed" id="reveal-feeds">Показать карточки</button>
      </section>
      <aside class="controls" aria-label="Параметры пользователя">
        <div class="controls-head"><h2>Профиль</h2><span class="profile-mode" id="active-profile-mode"></span></div>
        <label class="field-label" for="profile-select">${icon('user')} Пользователь</label><div class="select-wrap"><select id="profile-select"></select></div>
        <div class="divider"></div>
        <label class="field-label" for="origin">${icon('map-pin')} Откуда</label><div class="select-wrap"><select id="origin"></select></div>
        <label class="field-label field-label--spaced" for="destination">${icon('compass')} Куда</label><div class="select-wrap"><select id="destination"></select></div>
        <div class="field-label interest-heading" id="interests-label">${icon('heart')} Интересы</div><div id="interests" role="group" aria-labelledby="interests-label"></div>
        <label class="field-label" for="stage">${icon('calendar')} Стадия путешествия</label><div class="select-wrap"><select id="stage"></select></div>
        <label class="field-label field-label--spaced" for="verticals">${icon('layers')} Вертикали</label><div class="select-wrap"><select id="verticals" multiple data-exclusive-value="none" data-empty-label="Не определены"></select></div>
        <details class="model-details"><summary>Как работает подбор</summary><dl><div><dt>География</dt><dd>+48</dd></div><div><dt>Интересы</dt><dd>до +36</dd></div><div><dt>Стадия</dt><dd>+16</dd></div><div><dt>Вертикаль</dt><dd>+20</dd></div></dl><p>Интересы сопоставляются с темами карточек. Равные оценки сохраняют исходный порядок.</p></details>
      </aside>
    </main>
    <main id="view-cards" class="management-view" hidden></main>
    <main id="view-users" class="management-view" hidden></main>
  </div>
  <dialog id="card-dialog" aria-labelledby="dialog-title"><button class="dialog-close" id="dialog-close" aria-label="Закрыть">${icon('cross-small')}</button><div id="dialog-body"></div></dialog>
`;

const $ = selector => document.querySelector(selector);
const selectOptions = (values, selected) => Object.entries(values).map(([value, label]) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('');

function renderControls() {
  $('#profile-select').innerHTML = `${activeProfileId?'':'<option value="">Свои параметры</option>'}${selectOptions(Object.fromEntries(profiles.map(p=>[p.id,profileNames[p.id]])),activeProfileId)}`;
  $('#active-profile-mode').textContent = activeProfileId ? profile.id : 'Свои параметры';
  $('#origin').innerHTML = selectOptions(cityLabels, profile.origin);
  $('#destination').innerHTML = selectOptions(cityLabels, profile.destination);
  $('#stage').innerHTML = selectOptions(userStageLabels, profile.stage);
  $('#verticals').innerHTML = Object.entries({...verticalLabels,none:'Не определены'}).map(([value,label])=>`<option value="${value}" ${(value==='none'?!profile.verticals.length:profile.verticals.includes(value))?'selected':''}>${escapeHtml(label)}</option>`).join('');
  $('#interests').innerHTML = interestPicker(profile.interests);
  bindInterestPicker($('#interests .profile-interest-picker'), selected=>{
    profile.interests=selected;
    markCustomProfile();renderFeeds();revealFeeds();
  });
  enhanceSelects();
}

function markCustomProfile() {
  activeProfileId=null;
  const select=$('#profile-select');
  if(!select.querySelector('option[value=""]'))select.insertAdjacentHTML('afterbegin','<option value="">Свои параметры</option>');
  select.value='';$('#active-profile-mode').textContent='Свои параметры';
  enhanceSelects();
}

function renderCard(item, kind, index) {
  return `<button class="feed-card${item.width > item.height ? ' feed-card--wide' : ''}" data-card="${item.id}" data-kind="${kind}" aria-label="${escapeHtml(item.title)}. Открыть объяснение позиции"><img src="${item.image}" alt="${escapeHtml(item.title)}" loading="${index < 6 ? 'eager' : 'lazy'}" /></button>`;
}

function renderFeeds() {
  const ranked = rankedCards(profile);
  const staticItems = cards.map((item, originalIndex) => ({ ...item, ...scoreCard(item, profile), originalIndex }));
  $('#static-cards').innerHTML = `<div class="card-grid">${staticItems.map((item, i) => renderCard(item, 'static', i)).join('')}</div>`;
  $('#personalized-cards').innerHTML = `<div class="card-grid">${ranked.map((item, i) => renderCard(item, 'personalized', i)).join('')}</div>`;
}

function revealFeeds() {
  for (const kind of ['static', 'personalized']) {
    const feed = $(`#${kind}-feed`);
    const openingHeight = feed.querySelector('.app-opening').offsetHeight;
    const offersHeight = feed.querySelector('.app-offers').offsetHeight;
    feed.scrollTo({ top: Math.max(0, openingHeight + offersHeight - 36), behavior: 'auto' });
  }
}

function showCard(id, kind) {
  const item = cards.find(c => c.id === id);
  if (!item) return;
  const { score, parts } = scoreCard(item, profile);
  const staticPosition = cards.findIndex(c => c.id === id) + 1;
  const rankPosition = rankedCards(profile).findIndex(c => c.id === id) + 1;
  $('#dialog-body').innerHTML = `<div class="dialog-layout"><img class="dialog-image" src="${item.image}" alt="${escapeHtml(item.title)}"><div class="dialog-copy"><span class="section-number">#${String(id).padStart(3, '0')}</span><h2 id="dialog-title">${escapeHtml(item.title)}</h2><p>Без персонализации: <strong>№${staticPosition}</strong><br>Для пользователя: <strong>№${rankPosition}</strong></p><div class="dialog-score">${score} баллов</div>${parts.length ? `<ul class="reason-list">${parts.map(p => `<li><span>${escapeHtml(p.label)}</span><strong>+${p.value}</strong></li>`).join('')}</ul>` : '<p class="no-reason">Нет совпадений с профилем.</p>'}</div></div>`;
  $('#card-dialog').showModal();
}

$('#profile-select').addEventListener('change', event => {
  const selected=profiles.find(p=>p.id===event.target.value);if(!selected)return;
  profile = structuredClone(selected);
  activeProfileId = selected.id;
  renderControls(); renderFeeds(); revealFeeds();
});

for (const key of ['origin', 'destination', 'stage', 'verticals']) {
  $(`#${key}`).addEventListener('change', event => {
    profile[key] = key==='verticals' ? [...event.target.selectedOptions].map(option=>option.value).filter(value=>value!=='none') : event.target.value;
    markCustomProfile();renderFeeds();revealFeeds();
  });
}

$('.phones').addEventListener('click', event => {
  const button = event.target.closest('[data-card]');
  if (button) showCard(Number(button.dataset.card), button.dataset.kind);
});

$('#dialog-close').addEventListener('click', () => $('#card-dialog').close());
$('#reveal-feeds').addEventListener('click', revealFeeds);
$('#card-dialog').addEventListener('click', event => { if (event.target === $('#card-dialog')) $('#card-dialog').close(); });

renderControls();
renderFeeds();
window.feedApp = {
  refresh() {
    if(activeProfileId)profile=structuredClone(profiles.find(p=>p.id===activeProfileId));
    renderControls();renderFeeds();
  },
  applyProfile(selected) {
    profile = structuredClone(selected);
    activeProfileId = selected.id;
    renderControls(); renderFeeds();
    requestAnimationFrame(revealFeeds);
  },
};
})();
