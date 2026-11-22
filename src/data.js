(() => {
  const {stageLabels:userStageLabels,verticalLabels,presaleVerticalLabels,interestLabels:userInterestLabels} = window.userSchema;
  const {fields, geographyLabels, tripStatusLabels, interestLabels, cardTypeLabels, materialLabels, currencyLabels} = window.cardSchema;
  const profileNames = window.profileNames;
  const storageKeys = {cards:'tutu-lab:cards:v3', previousCards:'tutu-lab:cards:v2', legacyCards:'tutu-lab:cards:v1', profiles:'tutu-lab:profiles:v4', previousProfiles:'tutu-lab:profiles:v3', legacyProfiles:'tutu-lab:profiles:v2'};
  const storageWarnings = [];
  function readSaved(key) {
    try { const text = localStorage.getItem(key); return text ? JSON.parse(text) : {}; }
    catch { storageWarnings.push('Не удалось прочитать локальные изменения. Загружены исходные данные.'); return {}; }
  }
  function writeSaved(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
  const reviews = new Map((window.cardAnnotationReview?.decisions || []).map(r=>[r.id,r]));
  const annotations = new Map(window.cardAnnotations.map(a=>[a.id,a]));
  const savedCards = readSaved(storageKeys.cards);
  const previousCards = readSaved(storageKeys.previousCards);
  const legacyCards = readSaved(storageKeys.legacyCards);
  const savedProfiles = readSaved(storageKeys.profiles);
  const previousProfiles = readSaved(storageKeys.previousProfiles);
  const legacyProfiles = readSaved(storageKeys.legacyProfiles);
  const baseProfiles = structuredClone(window.syntheticProfiles);
  const editedCards = {};

  function validKeys(values, labels) {
    return Array.isArray(values) && new Set(values).size===values.length
      && values.every(key=>Object.hasOwn(labels,key));
  }
  function validDate(value) {
    if (value==='') return true;
    if (typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const time=Date.parse(value);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0,10)===value;
  }
  function validateCard(card) {
    if (!card || Object.keys(card).length!==fields.length || fields.some(key=>!Object.hasOwn(card,key))) return 'Проверьте поля карточки.';
    if (!card.geography || Object.keys(card.geography).length!==Object.keys(geographyLabels).length
      || Object.entries(geographyLabels).some(([level,labels])=>!validKeys(card.geography[level],labels))) return 'Проверьте географию.';
    if (!validKeys(card.tripStatuses,tripStatusLabels) || !card.tripStatuses.length
      || (card.tripStatuses.includes('none') && card.tripStatuses.length>1)) return 'Выберите стадии или «Не определён».';
    if (!validKeys(card.topics,interestLabels)) return 'Выберите темы из справочника.';
    if (!validKeys(card.vertical,verticalLabels) || !card.vertical.length
      || (card.vertical.includes('none') && card.vertical.length>1)) return 'Выберите вертикали или «Не определена».';
    for (const [field,labels] of [['cardType',cardTypeLabels],['materialType',materialLabels],['currency',currencyLabels]]) {
      if (!Object.hasOwn(labels,card[field])) return 'Проверьте тип карточки, тип материала и актуальность.';
    }
    if (![card.createdAt,card.publishedAt,card.validUntil].every(validDate)) return 'Проверьте даты карточки.';
    return '';
  }

  function migrateCard(label, old, type) {
    if (!Array.isArray(old?.destinations) || !Array.isArray(old.stages) || !old.currency) return null;
    const base = window.cardFields.fromAnnotation(label,type);
    const derived = window.cardFields.fromAnnotation({...label,stages:old.stages,currency:old.currency},type);
    if (JSON.stringify(old.destinations)!==JSON.stringify(label.destinations)) base.geography=window.cardFields.geographyFromPlaces(old.destinations);
    base.tripStatuses=derived.tripStatuses.length ? derived.tripStatuses : ['none'];
    base.currency=old.currency.status==='expired' ? 'expired' : old.currency.status==='verified' ? 'active' : derived.currency;
    base.validUntil=old.currency.validUntil || '';
    if (old.signal!==label.signal) base.vertical=[old.signal || 'none'];
    if (old.format!==label.format) {
      const material = {guide:'guide', collection:'collection', story:'review', promotion:'promotion'};
      if (material[old.format]) base.materialType=material[old.format];
    }
    return base;
  }

  const cards = window.cardManifest.map(([id,sourceTitle,width,height,type]) => {
    const label = {...annotations.get(id),...reviews.get(id)?.overrides};
    const old = legacyCards?.[id];
    const previous = previousCards?.[id];
    const fallback = window.cardFields.fromAnnotation(label,type);
    const migrated = previous && {
      createdAt:fallback.createdAt, publishedAt:fallback.publishedAt, validUntil:old?.currency?.validUntil || fallback.validUntil,
      ...previous,
      vertical:typeof previous.vertical==='string' ? [previous.vertical] : previous.vertical,
      materialType:previous.materialType==='digest' ? 'collection' : previous.materialType,
    };
    const saved = savedCards?.[id] || migrated || migrateCard(label,old,type);
    const card = saved && !validateCard(saved) ? saved : fallback;
    if (saved && card===saved) editedCards[id]=card;
    return {
      id, title:typeof old?.title==='string' && old.title.trim() ? old.title : label.title || sourceTitle,
      image:`./cards/2026-11-14/${String(id).padStart(3,'0')}.png`, width, height,
      geographyRole:['origin','destination'].includes(old?.geographyRole) ? old.geographyRole : label.geographyRole,
      fields:card,
    };
  });
  function validateProfile(p) {
    const keys=['id','interests','stage','presales'];
    if (!p || Object.keys(p).length!==keys.length || keys.some(key=>!Object.hasOwn(p,key))) return 'Проверьте поля профиля.';
    if (typeof p.id!=='string' || !Object.hasOwn(profileNames,p.id)) return 'Неизвестный ID пользователя.';
    if (!Object.hasOwn(userStageLabels,p.stage)) return 'Выберите стадию путешествия.';
    if (!validKeys(p.interests,userInterestLabels)) return 'Выберите интересы из предложенного списка.';
    if (!Array.isArray(p.presales)) return 'Проверьте пресейлы.';
    for (const entry of p.presales) {
      if (!entry || !validKeys(entry.verticals,presaleVerticalLabels)) return 'Выберите вертикали пресейла из списка.';
      const {destination,tripStart,tripEnd,searchedAt}=entry;
      if (!destination || Object.entries(geographyLabels).some(([level,labels])=>
        destination[level]!=='' && !Object.hasOwn(labels,destination[level]))) return 'Проверьте географию пресейла.';
      if (![tripStart,tripEnd,searchedAt].every(validDate) || (tripStart && tripEnd && tripStart>tripEnd)) return 'Проверьте даты пресейла. Конец поездки должен быть не раньше начала.';
    }
    return '';
  }
  const profiles = baseProfiles.map(p => {
    const old=previousProfiles?.[p.id] || legacyProfiles?.[p.id];
    const verticals=old?.verticals || (old?.vertical && old.vertical!=='none' ? [old.vertical] : []);
    const migrated=old && {
      id:p.id, stage:old.stage, interests:old.interests,
      presales:old.destination!=='none' || verticals.length ? [{
        destination:window.cardFields.completeDestination({city:old.destination==='none' ? '' : old.destination}),
        verticals, tripStart:'', tripEnd:'', searchedAt:'',
      }] : [],
    };
    const candidate=savedProfiles?.[p.id] || migrated;
    return candidate && !validateProfile(candidate) ? structuredClone(candidate) : p;
  });
  function updateCard(id, changes) {
    const item = cards.find(c=>c.id===id);
    if (!item) throw new Error('Карточка не найдена.');
    const error = validateCard(changes);
    if (error) throw new Error(error);
    item.fields = structuredClone(changes);
    editedCards[id] = item.fields;
    return writeSaved(storageKeys.cards,editedCards);
  }
  function updateProfile(id, changes) {
    const p=profiles.find(p=>p.id === id); if(!p) throw new Error('Профиль не найден.');
    const next={...p,...changes,id:p.id}; const error=validateProfile(next); if(error) throw new Error(error);
    Object.assign(p,next);
    return writeSaved(storageKeys.profiles,Object.fromEntries(profiles.map(p=>[p.id,p])));
  }
  window.feedData={cards,profiles,profileNames,userStageLabels,verticalLabels,userInterestLabels,storageWarnings,updateCard,updateProfile,validateCard,validateProfile};
})();
