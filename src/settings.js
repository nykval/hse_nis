(() => {
  const D = window.feedData;
  const {cards, profiles, profileNames, userStageLabels, verticalLabels, userInterestLabels} = D;
  const {
    geographyLabels, geographyFields, geographyText, tripStatusLabels,
    interestLabels, interestGroups, cardTypeLabels, materialLabels, currencyLabels,
  } = window.cardSchema;
  const {interestPicker, bindInterestPicker, presaleEditor, bindPresales, readPresales, presaleSummary, formatDate} = window.profileUI;
  const {icon,enhanceSelects} = window.appUI;
  const {presaleVerticalLabels}=window.userSchema;
  const topicTerms = {item:'тему', choose:'Выбрать темы', search:'Поиск тем', placeholder:'Найти тему…'};
  const $ = selector=>document.querySelector(selector);
  const esc = value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tag = text=>`<span class="data-tag">${esc(text)}</span>`;
  const options = (labels, selected=[])=>Object.entries(labels).map(([key,label])=>
    `<option value="${esc(key)}" ${selected.includes(key)?'selected':''}>${esc(label)}</option>`).join('');
  const filterOptions = (labels)=>`<option value="">Все значения</option>${options(labels)}`;
  const labelList = (keys,labels)=>keys.map(key=>labels[key]).join(', ');
  const geographyOptions = Object.fromEntries(Object.entries(geographyLabels).flatMap(([level,labels])=>
    Object.entries(labels).map(([key,label])=>[`${level}/${key}`,label])));
  geographyOptions.unspecified = 'Не указана';
  const filterFields = {
    geography:['География',geographyOptions], topics:['Тема',interestLabels],
    tripStatuses:['Статус поездки пользователя',tripStatusLabels], cardType:['Тип карточки',cardTypeLabels],
    materialType:['Тип материала',materialLabels], currency:['Актуальность',currencyLabels], vertical:['Вертикали',verticalLabels],
  };
  const fieldIcons={geography:'map-pin',topics:'heart',tripStatuses:'calendar',cardType:'grid',materialType:'document',currency:'clock',vertical:'layers',stage:'calendar'};
  const filters = {query:'', ...Object.fromEntries(Object.keys(filterFields).map(key=>[key,'']))};
  let layout = 'grid';

  function toast(message,error=false) {
    const node=$('#app-toast');
    node.textContent=message;
    node.classList.toggle('is-error',error);
    node.hidden=false;
    clearTimeout(toast.timeout);
    toast.timeout=setTimeout(()=>node.hidden=true,6500);
  }
  function showView(view) {
    if (!['comparison','cards','users'].includes(view)) view='comparison';
    for (const key of ['comparison','cards','users']) {
      $(`#view-${key}`).hidden=key!==view;
      const link=$(`[data-view="${key}"]`);
      if (key===view) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if (view==='cards') renderCatalog();
    if (view==='users') renderUsers();
    enhanceSelects();
  }

  $('#view-cards').innerHTML=`<h1 class="sr-only">Карточки</h1>
    <div class="catalog-toolbar"><label class="search-field">${icon('search')}<input id="card-search" type="search" placeholder="Поиск карточек…" aria-label="Поиск по названию, ID, месту или теме"></label>
      <button class="secondary-button" id="toggle-filters" aria-expanded="false" aria-controls="catalog-filter-panel">${icon('settings-sliders')} Фильтры <span id="filter-count" class="button-count" hidden></span></button>
      <div class="view-switch" role="group" aria-label="Вид каталога"><button data-layout="grid" aria-pressed="true">${icon('grid')} Плитки</button><button data-layout="list" aria-pressed="false">${icon('list')} Список</button></div>
    </div>
    <div class="catalog-filters" id="catalog-filter-panel" hidden>
      ${Object.entries(filterFields).map(([key,[label,labels]])=>`<div class="catalog-filter"><label class="field-caption" for="filter-${key}">${icon(fieldIcons[key])}${esc(label)}</label><select id="filter-${key}">${key==='topics'
        ? `<option value="">Все темы</option>${interestGroups.map(group=>`<optgroup label="${esc(group.label)}">${options(Object.fromEntries(group.values.map(([id,name])=>[id,name])))}</optgroup>`).join('')}`
        : filterOptions(labels)}</select></div>`).join('')}
    </div>
    <section class="active-filter-bar" id="active-filter-bar" aria-label="Активные фильтры" hidden><p id="catalog-count" role="status" aria-live="polite"></p><div class="active-filter-chips" id="active-filter-chips"></div><button class="filter-reset" id="clear-filters">Сбросить всё</button></section>
    <div id="catalog" class="catalog-grid"></div>
    <p class="local-note">Изменения сохраняются в этом браузере</p>`;
  $('#view-users').innerHTML=`<h1 class="sr-only">Пользователи</h1><div id="user-list" class="user-grid"></div>`;
  document.body.insertAdjacentHTML('beforeend',`<div id="app-toast" class="app-toast" role="status" aria-live="polite" hidden></div>
    <dialog id="manage-dialog" class="manage-dialog" aria-labelledby="manage-title"><button type="button" class="dialog-close" id="manage-close" aria-label="Закрыть редактор">${icon('cross-small')}</button><div id="manage-body"></div></dialog>`);

  function matchesField(card,key,value) {
    if (key==='currency') return window.feedScoring.effectiveCurrency(card)===value;
    if (key==='geography') {
      if (value==='unspecified') return !Object.values(card.geography).some(values=>values.length);
      const [level,place]=value.split('/');
      return card.geography[level].includes(place);
    }
    return Array.isArray(card[key]) ? card[key].includes(value) : card[key]===value;
  }
  function renderCatalog() {
    const query=filters.query.trim().toLocaleLowerCase('ru').replace(/^#/,'');
    const selected=Object.entries(filters).filter(([key,value])=>key!=='query' && value);
    const items=cards.filter(c=>{
      const haystack=[c.id,String(c.id).padStart(3,'0'),c.title,geographyText(c.fields.geography),labelList(c.fields.topics,interestLabels)].join(' ').toLocaleLowerCase('ru');
      return (!query || haystack.includes(query)) && selected.every(([key,value])=>matchesField(c.fields,key,value));
    });
    const active=filters.query.trim() ? [['query',filters.query.trim()],...selected] : selected;
    $('#filter-count').textContent=selected.length;
    $('#filter-count').hidden=!selected.length;
    $('#active-filter-bar').hidden=!active.length;
    $('#catalog-count').innerHTML=`<strong>${items.length}</strong> из ${cards.length}`;
    $('#active-filter-chips').innerHTML=active.map(([key,value])=>{
      const [label,labels]=filterFields[key] || ['Поиск',{}];
      return `<button class="active-filter-chip" data-clear-filter="${key}" aria-label="Снять фильтр ${esc(label)}"><span>${esc(label)}: <strong>${esc(labels[value] || value)}</strong></span>${icon('cross-small')}</button>`;
    }).join('');
    $('#catalog').className=layout==='list' ? 'catalog-list' : 'catalog-grid';
    $('#catalog').innerHTML=items.length ? items.map(c=>{
      const {geography,topics,cardType,materialType}=c.fields;
      return `<button class="catalog-card" data-edit-card="${c.id}" aria-label="Редактировать карточку ${c.id}: ${esc(c.title)}">
        <div class="catalog-preview"><img src="${c.image}" alt="" loading="lazy" width="${c.width}" height="${c.height}"><span class="catalog-edit-hint" aria-hidden="true">${icon('pencil')}</span></div>
        <div class="catalog-copy">
          <div class="catalog-card-type">${icon(cardType)}${esc(cardTypeLabels[cardType])} · ${esc(materialLabels[materialType])}</div>
          <h2>${esc(c.title)}</h2><p class="card-place">${icon('map-pin')}${esc(geographyText(geography) || 'География не указана')}</p>
          <div class="data-tags">${topics.map(topic=>tag(interestLabels[topic])).join('')}</div>
        </div>
      </button>`;
    }).join('') : `<div class="empty-state"><h2>Ничего не найдено</h2><button class="secondary-button" data-reset-filters>Сбросить фильтры</button></div>`;
  }
  function renderUsers() {
    $('#user-list').innerHTML=profiles.map((p,index)=>`<article class="user-card">
      <div class="user-card-top"><div class="user-avatar avatar-${index}">${esc(profileNames[p.id][0])}</div><div class="user-identity"><h2 class="user-name">${esc(profileNames[p.id])}</h2><p>${esc(p.id)}</p></div><button class="icon-button user-edit" type="button" data-edit-user="${p.id}" aria-label="Изменить пользователя: ${esc(profileNames[p.id])}" title="Изменить">${icon('pencil')}</button></div>
      <dl class="profile-facts">
        <div><dt>${icon('calendar')} Стадия</dt><dd>${esc(userStageLabels[p.stage])}</dd></div>
      </dl>
      <div class="user-field-label">${icon('layers')} Пресейлы</div>
      ${p.presales.length ? `<div class="profile-presales">${p.presales.map(entry=>`<dl class="profile-facts presale-facts">
        <div><dt>Куда</dt><dd>${esc(presaleSummary(entry))}</dd></div>
        <div><dt>Вертикали</dt><dd>${esc(labelList(entry.verticals,presaleVerticalLabels) || 'Не определены')}</dd></div>
        ${entry.tripStart || entry.tripEnd ? `<div><dt>Период поездки</dt><dd>${formatDate(entry.tripStart)} — ${formatDate(entry.tripEnd)}</dd></div>` : ''}
        ${entry.searchedAt ? `<div><dt>Дата поиска</dt><dd>${formatDate(entry.searchedAt)}</dd></div>` : ''}
      </dl>`).join('')}</div>` : '<p class="field-hint">Не определены</p>'}
      <div class="user-field-label">${icon('heart')} Интересы</div><div class="data-tags user-interests">${p.interests.length?p.interests.map(id=>tag(userInterestLabels[id])).join(''):'Не выбраны'}</div>
    </article>`).join('');
  }
  function checks(name,labels,selected) {
    return `<div class="checkbox-chips">${Object.entries(labels).map(([key,label])=>
      `<label><input type="checkbox" name="${name}" value="${esc(key)}" ${selected.includes(key)?'checked':''}><span>${esc(label)}</span></label>`).join('')}</div>`;
  }
  function select(label,name,labels,selected,{multiple=false,checkbox=false,exclusive='',emptyLabel=''}={}) {
    const symbol=fieldIcons[name];
    return `<div class="editor-field"><label class="field-caption" for="edit-${name}">${icon(symbol)}${esc(label)}</label>
      <select id="edit-${name}" name="${name}" ${multiple?'multiple':''} ${checkbox?'data-checkbox':''}
        ${exclusive?`data-exclusive-value="${exclusive}"`:''} ${emptyLabel?`data-empty-label="${esc(emptyLabel)}"`:''}>
        ${options(labels,multiple?selected:[selected])}
      </select></div>`;
  }
  const footer=`<div class="editor-footer"><p id="editor-error" class="editor-error" role="alert"></p><button type="button" class="secondary-button" data-cancel-editor>Отмена</button><button type="submit" class="primary-button">${icon('check')} Сохранить</button></div>`;
  function openEditor(markup) {
    $('#manage-body').innerHTML=markup;
    bindInterestPicker($('#manage-body .profile-interest-picker'), selected=>{
      const hint=$('#empty-topic');
      if (hint) hint.hidden=selected.length>0;
    });
    const presales=$('#manage-body .presale-fieldset');
    if (presales) bindPresales(presales);
    $('#manage-dialog').showModal();
    $('#manage-dialog').scrollTop=0;
    enhanceSelects($('#manage-body'));
  }
  function geographySummary(geography) {
    return Object.entries(geographyFields).map(([level,label])=>
      `<div><dt>${esc(label)}</dt><dd>${esc(labelList(geography[level],geographyLabels[level]) || '—')}</dd></div>`).join('');
  }
  function dateField(name,label,value) {
    return `<label class="editor-field date-field"><span class="field-caption">${icon('calendar')}${esc(label)}</span><input type="date" name="${name}" value="${esc(value)}"></label>`;
  }
  function editCard(id) {
    const item=cards.find(c=>c.id===id);
    if (!item) return;
    const {geography,tripStatuses,topics,cardType,materialType,currency,vertical,createdAt,publishedAt,validUntil}=item.fields;
    openEditor(`<form id="card-form" data-id="${id}"><div class="editor-heading"><span class="editor-id">Карточка №${String(id).padStart(3,'0')}</span><h2 id="manage-title">${esc(item.title)}</h2></div>
      <div class="card-editor-layout">
        <div class="editor-preview"><img src="${item.image}" width="${item.width}" height="${item.height}" alt="${esc(item.title)}"></div>
        <div class="editor-fields">
          <fieldset><legend>География</legend><dl class="geography-summary" id="selected-geography">${geographySummary(geography)}</dl>
            <details class="geography-picker"><summary>${icon('map-pin')} Выбрать географию ${icon('chevron','picker-chevron')}</summary>
              <input type="search" id="geography-search" placeholder="Найти место…" aria-label="Поиск географии">
              <div class="geography-options">${Object.entries(geographyFields).map(([level,label])=>`<fieldset data-geography-level><legend>${esc(label)}</legend>${checks(level,geographyLabels[level],geography[level])}</fieldset>`).join('')}</div>
            </details>
          </fieldset>
          ${select('Статус поездки пользователя','tripStatuses',tripStatusLabels,tripStatuses,{multiple:true,exclusive:'none'})}
          <fieldset><legend>Тема</legend><p class="field-hint" id="empty-topic" ${topics.length?'hidden':''}>${id===94?'Подходящей темы в справочнике нет.':'Тема не выбрана.'}</p>${interestPicker(topics,topicTerms)}</fieldset>
          <div class="editor-row">${select('Тип карточки','cardType',cardTypeLabels,cardType,{checkbox:true})}${select('Тип материала','materialType',materialLabels,materialType,{checkbox:true})}</div>
          <div class="editor-row">${select('Актуальность','currency',currencyLabels,currency,{checkbox:true})}${select('Вертикали','vertical',verticalLabels,vertical,{multiple:true,exclusive:'none'})}</div>
          <div class="editor-row">${dateField('validUntil','Актуальна до',validUntil)}${currency!=='expired' && window.feedScoring.effectiveCurrency(item.fields)==='expired' ? '<p>Срок актуальности истёк по указанной дате.</p>' : ''}</div>
          <div class="editor-row">${dateField('createdAt','Дата создания',createdAt)}${dateField('publishedAt','Дата публикации',publishedAt)}</div>
        </div>
      </div>${footer}</form>`);
  }
  function editUser(id) {
    const p=profiles.find(profile=>profile.id===id);
    if (!p) return;
    openEditor(`<form id="user-form" data-id="${esc(id)}"><div class="editor-heading"><h2 id="manage-title">${esc(profileNames[id])}</h2></div><div class="user-editor-fields">
      <fieldset><legend>Интересы</legend>${interestPicker(p.interests)}</fieldset>
      ${select('Стадия путешествия','stage',userStageLabels,p.stage)}
      ${presaleEditor(p.presales)}
      </div>${footer}</form>`);
  }

  function readGeography(data) {
    return Object.fromEntries(Object.keys(geographyFields).map(level=>[level,data.getAll(level)]));
  }
  function resetFilters() {
    for (const key of Object.keys(filters)) filters[key]='';
    $('#card-search').value='';
    for (const select of document.querySelectorAll('.catalog-filters select')) select.value='';
    enhanceSelects();
    renderCatalog();
  }
  $('#card-search').addEventListener('input',event=>{filters.query=event.target.value;renderCatalog();});
  for (const key of Object.keys(filterFields)) $(`#filter-${key}`).addEventListener('change',event=>{filters[key]=event.target.value;renderCatalog();});
  $('#clear-filters').addEventListener('click',resetFilters);
  $('#toggle-filters').addEventListener('click',()=>{
    const panel=$('#catalog-filter-panel');
    panel.hidden=!panel.hidden;
    $('#toggle-filters').setAttribute('aria-expanded',String(!panel.hidden));
    enhanceSelects(panel);
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    const data=button.dataset;
    if (data.editCard) editCard(Number(data.editCard));
    if (data.editUser) editUser(data.editUser);
    if (data.layout) {
      layout=data.layout;
      for (const node of document.querySelectorAll('[data-layout]')) node.setAttribute('aria-pressed',node.dataset.layout===layout);
      renderCatalog();
    }
    if (data.clearFilter) {
      const key=data.clearFilter;
      const position=[...document.querySelectorAll('[data-clear-filter]')].indexOf(button);
      filters[key]='';
      $(key==='query' ? '#card-search' : `#filter-${key}`).value='';
      enhanceSelects();
      renderCatalog();
      const chips=[...document.querySelectorAll('[data-clear-filter]')];
      (chips[Math.min(position,chips.length-1)] || $('#toggle-filters')).focus({preventScroll:true});
    }
    if (button.hasAttribute('data-reset-filters')) resetFilters();
    if (button.hasAttribute('data-cancel-editor') || button.id==='manage-close') $('#manage-dialog').close();
  });
  $('#manage-dialog').addEventListener('click',event=>{if (event.target===$('#manage-dialog')) $('#manage-dialog').close();});
  $('#manage-body').addEventListener('input',event=>{
    if (event.target.id!=='geography-search') return;
    const query=event.target.value.trim().toLocaleLowerCase('ru');
    for (const group of document.querySelectorAll('[data-geography-level]')) {
      const labels=[...group.querySelectorAll('label')];
      for (const label of labels) label.hidden=!label.textContent.toLocaleLowerCase('ru').includes(query);
      group.hidden=labels.every(label=>label.hidden);
    }
  });
  $('#manage-body').addEventListener('change',event=>{
    const {name,form}=event.target;
    if (form?.id!=='card-form') return;
    if (Object.hasOwn(geographyFields,name)) {
      $('#selected-geography').innerHTML=geographySummary(readGeography(new FormData(form)));
    }
  });
  $('#manage-body').addEventListener('submit',event=>{
    event.preventDefault();
    const form=event.target;
    const data=new FormData(form);
    try {
      let persisted;
      if (form.id==='card-form') {
        persisted=D.updateCard(Number(form.dataset.id),{
          geography:readGeography(data), tripStatuses:data.getAll('tripStatuses'), topics:data.getAll('interests'),
          cardType:data.get('cardType'), materialType:data.get('materialType'), currency:data.get('currency'), vertical:data.getAll('vertical'),
          createdAt:data.get('createdAt'), publishedAt:data.get('publishedAt'), validUntil:data.get('validUntil'),
        });
        renderCatalog();
      } else {
        persisted=D.updateProfile(form.dataset.id,{
          interests:data.getAll('interests'), stage:data.get('stage'), presales:readPresales(form),
        });
        renderUsers();
      }
      window.feedApp.refresh();
      $('#manage-dialog').close();
      toast(persisted?'Сохранено в браузере.':'Изменения применены до закрытия страницы. Браузер запретил сохранение.',!persisted);
    } catch(error) { $('#editor-error').textContent=error.message; }
  });
  window.addEventListener('hashchange',()=>showView(location.hash.slice(1)));
  showView(location.hash.slice(1));
  if (D.storageWarnings.length) toast(D.storageWarnings.join(' '),true);
})();
