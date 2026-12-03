(() => {
const { cards, profiles, profileNames, userStageLabels } = window.feedData;
const { rankedCards, sourceLayout, isLargeCard, weights, adjustments, freshnessDays } = window.feedScoring;
const { interestPicker, bindInterestPicker, presaleEditor, bindPresales } = window.profileUI;
const {icon,enhanceSelects} = window.appUI;

let profile = structuredClone(profiles[0]);
let activeProfileId = profiles[0].id;
let ranked = [];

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
        <label class="field-label" for="stage">${icon('calendar')} Стадия путешествия</label><div class="select-wrap"><select id="stage"></select></div>
        <div class="field-label interest-heading" id="interests-label">${icon('heart')} Интересы</div><div id="interests" role="group" aria-labelledby="interests-label"></div>
        <div id="feed-presales"></div>
        <p id="feed-ranking-status" class="feed-ranking-status" role="status" hidden>Параметры для персонализации не заданы. Сохранён исходный порядок карточек.</p>
        <details class="model-details"><summary>Как работает скоринг</summary><dl><div><dt>География</dt><dd>до ${weights.geography}</dd></div><div><dt>Стадия</dt><dd>до ${weights.stage}</dd></div><div><dt>Темы и интересы</dt><dd>до ${weights.topics}</dd></div><div><dt>Вертикали</dt><dd>до ${weights.vertical}</dd></div></dl><dl>
          <div><dt>Публикация менее ${freshnessDays} дней назад, срок актуальности не истёк</dt><dd>+${adjustments.fresh.value}</dd></div>
          <div><dt>${adjustments.expired.label}</dt><dd>−${-adjustments.expired.value}</dd></div>
          <div><dt>${adjustments.sameMaterial.label}</dt><dd>−${-adjustments.sameMaterial.value}</dd></div>
          <div><dt>Две полноширинные карточки подряд</dt><dd>−${-adjustments.wide.value}</dd></div>
        </dl><p>На каждом шаге выбирается допустимая карточка с наибольшим скором. После первой вертикальной карточки допустимы только вертикальные. При равенстве побеждает карточка с более ранней исходной позицией.</p></details>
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
  $('#stage').innerHTML = selectOptions(userStageLabels, profile.stage);
  const presales=$('#feed-presales');
  presales.innerHTML=presaleEditor(profile.presales);
  bindPresales(presales, entries=>{
    profile.presales=entries;
    markCustomProfile();renderFeeds();revealFeeds();
  });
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
  return `<button class="feed-card${item.fullWidth ? ' feed-card--wide' : ''}${item.fullWidth && !isLargeCard(item) ? ' feed-card--adapted' : ''}" data-card="${item.id}" data-kind="${kind}" aria-label="${escapeHtml(item.title)}. Открыть объяснение позиции"><img src="${item.image}" alt="${escapeHtml(item.title)}" loading="${index < 6 ? 'eager' : 'lazy'}" /></button>`;
}

function renderFeeds() {
  ranked = rankedCards(profile);
  $('#feed-ranking-status').hidden=ranked[0]?.personalizationApplied!==false;
  $('#static-cards').innerHTML = `<div class="card-grid">${sourceLayout(cards).map((item, i) => renderCard(item, 'static', i)).join('')}</div>`;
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

const scoreFormat = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:2});
const points = value => scoreFormat.format(value);
const signedPoints = value => value<0 ? `−${points(-value)}` : `+${points(value)}`;

function showCard(button) {
  const id=Number(button.dataset.card);
  const rankIndex=ranked.findIndex(card=>card.id===id);
  if (rankIndex<0) return;
  const {image,title,score,base,parts,modifiers,personalizationApplied,completesRow,fullWidth}=ranked[rankIndex];
  const adapted=fullWidth && !isLargeCard(ranked[rankIndex]);
  const staticPosition=cards.findIndex(card=>card.id===id)+1;
  const staticActive=button.dataset.kind==='static';
  const row=part=>`<li><span>${escapeHtml(part.label)}</span><strong class="${part.value<0?'is-penalty':''}">${part.max ? `${points(part.value)} <small>/ ${part.max}</small>` : signedPoints(part.value)}</strong></li>`;
  $('#dialog-body').innerHTML = `<div class="score-layout">
    <div class="score-preview"><img src="${image}" alt="${escapeHtml(title)}"></div>
    <div class="score-copy">
      <p class="score-card-id">Карточка №${String(id).padStart(3,'0')}</p>
      <h2 id="dialog-title">${escapeHtml(title)}</h2>
      <dl class="score-positions">
        <div class="${staticActive?'is-current':''}"><dt>Без персонализации</dt><dd>№${staticPosition}</dd></div>
        <div class="${staticActive?'':'is-current'}"><dt>Для пользователя</dt><dd>№${rankIndex+1}</dd></div>
      </dl>
      ${personalizationApplied===false ? '<p>Параметры для персонализации не заданы. Сохранён исходный порядок; скоринг и корректировки не применялись.</p>' : `
      <div class="score-total"><span>Скор в персонализированной ленте</span><strong>${points(score)}</strong></div>
      ${completesRow ? '<p>Эта карточка заполняет второе место в ряду. Здесь доступны только вертикальные карточки.</p>' : ''}
      ${adapted ? '<p>Эта вертикальная карточка осталась без пары и занимает весь ряд. При расчёте штрафа за соседство она считается полноширинной.</p>' : ''}
      <section class="score-breakdown" aria-label="Детали расчёта">
        <h3>Базовый скор <span>${points(base)} / 100</span></h3>
        <ul>${parts.map(row).join('')}</ul>
        ${modifiers.length ? `<h3>Бонусы и штрафы</h3><ul>${modifiers.map(row).join('')}</ul>` : ''}
      </section>
      `}
    </div>
  </div>`;
  button.classList.add('feed-card--selected');
  $('#card-dialog').showModal();
}

$('#profile-select').addEventListener('change', event => {
  const selected=profiles.find(p=>p.id===event.target.value);if(!selected)return;
  profile = structuredClone(selected);
  activeProfileId = selected.id;
  renderControls(); renderFeeds(); revealFeeds();
});

$('#stage').addEventListener('change', event=>{
  profile.stage=event.target.value;
  markCustomProfile();renderFeeds();revealFeeds();
});

$('.phones').addEventListener('click', event => {
  const button = event.target.closest('[data-card]');
  if (button) showCard(button);
});

$('#card-dialog').addEventListener('close',()=>$('.feed-card--selected')?.classList.remove('feed-card--selected'));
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
