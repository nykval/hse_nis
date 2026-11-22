(() => {
  const {cityLabels,stageLabels:userStageLabels,verticalLabels,interestLabels:userInterestLabels} = window.userSchema;
  const {fields, geographyLabels, tripStatusLabels, interestLabels, cardTypeLabels, materialLabels, currencyLabels} = window.cardSchema;
  const profileNames = window.profileNames;
  const storageKeys = {cards:'tutu-lab:cards:v2', legacyCards:'tutu-lab:cards:v1', profiles:'tutu-lab:profiles:v3', legacyProfiles:'tutu-lab:profiles:v2'};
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
  const legacyCards = readSaved(storageKeys.legacyCards);
  const savedProfiles = readSaved(storageKeys.profiles);
  const legacyProfiles = readSaved(storageKeys.legacyProfiles);
  const baseProfiles = structuredClone(window.syntheticProfiles);
  const editedCards = {};

  function validKeys(values, labels) {
    return Array.isArray(values) && new Set(values).size===values.length
      && values.every(key=>Object.hasOwn(labels,key));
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
    return '';
  }

  function migrateCard(label, old, type) {
    if (!Array.isArray(old?.destinations) || !Array.isArray(old.stages) || !old.currency) return null;
    const base = window.cardFields.fromAnnotation(label,type);
    const derived = window.cardFields.fromAnnotation({...label,stages:old.stages,currency:old.currency},type);
    if (JSON.stringify(old.destinations)!==JSON.stringify(label.destinations)) base.geography=window.cardFields.geographyFromPlaces(old.destinations);
    base.tripStatuses=derived.tripStatuses.length ? derived.tripStatuses : ['none'];
    base.currency=old.currency.status==='expired' ? 'expired' : old.currency.status==='verified' ? 'active' : derived.currency;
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
    const stored = savedCards?.[id];
    const saved = typeof stored?.vertical==='string'
      ? {...stored, vertical:[stored.vertical]}
      : stored || migrateCard(label,old,type);
    const card = saved && !validateCard(saved) ? saved : window.cardFields.fromAnnotation(label,type);
    if (saved && card===saved) editedCards[id]=card;
    return {
      id, title:typeof old?.title==='string' && old.title.trim() ? old.title : label.title || sourceTitle,
      image:`./cards/2026-11-14/${String(id).padStart(3,'0')}.png`, width, height,
      geographyRole:['origin','destination'].includes(old?.geographyRole) ? old.geographyRole : label.geographyRole,
      fields:card,
    };
  });
  function validateProfile(p) {
    const fields=['id','interests','destination','origin','stage','verticals'];
    if (!p || Object.keys(p).length!==fields.length || fields.some(key=>!Object.hasOwn(p,key))) return 'Допустимы только ID, интересы, откуда, куда, стадия и вертикали.';
    if (typeof p.id!=='string' || !Object.hasOwn(profileNames,p.id)) return 'Неизвестный ID пользователя.';
    if (!Object.hasOwn(cityLabels,p.destination) || !Object.hasOwn(cityLabels,p.origin)) return 'Выберите город или «Не определён».';
    if (!Object.hasOwn(userStageLabels,p.stage)) return 'Выберите стадию путешествия.';
    if (!validKeys(p.verticals,verticalLabels) || p.verticals.includes('none')) return 'Выберите вертикали из списка.';
    if (!Array.isArray(p.interests) || p.interests.some(k=>!Object.hasOwn(userInterestLabels,k)) || new Set(p.interests).size!==p.interests.length) return 'Выберите интересы из предложенного списка.';
    return '';
  }
  const profiles = baseProfiles.map(p => {
    const stored=savedProfiles?.[p.id] || legacyProfiles?.[p.id];
    if(!stored)return structuredClone(p);
    const candidate={...stored,id:p.id};
    if(Object.hasOwn(candidate,'vertical') && !Object.hasOwn(candidate,'verticals')) {
      candidate.verticals=candidate.vertical==='none'?[]:[candidate.vertical];
      delete candidate.vertical;
    }
    return validateProfile(candidate)?structuredClone(p):structuredClone(candidate);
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
  function scoreCard(item, profile) {
    const {geography,topics,tripStatuses,vertical} = item.fields;
    const parts = [];
    const fromOrigin = item.geographyRole==='origin';
    if (geography.city.includes(fromOrigin ? profile.origin : profile.destination)) {
      parts.push({label:fromOrigin?'Совпадает город отправления':'Совпадает направление',value:48});
    }
    const matched = topics.filter(topic=>profile.interests.includes(topic));
    if (matched.length) parts.push({label:`Темы: ${matched.map(i=>interestLabels[i]).join(', ')}`,value:Math.min(matched.length*18,36)});
    if (tripStatuses.includes(profile.stage)) parts.push({label:'Подходит к стадии поездки',value:16});
    const matchedVerticals = vertical.filter(key=>key!=='none' && profile.verticals.includes(key));
    if (matchedVerticals.length) {
      parts.push({label:`${matchedVerticals.length===1?'Вертикаль':'Вертикали'}: ${matchedVerticals.map(key=>verticalLabels[key]).join(', ')}`,value:20});
    }
    return {score:parts.reduce((sum,part)=>sum+part.value,0),parts};
  }
  function rankedCards(profile) {
    return cards.map((item,originalIndex)=>({...item,...scoreCard(item,profile),originalIndex}))
      .sort((a,b)=>b.score-a.score || a.originalIndex-b.originalIndex);
  }
  window.feedData={cards,profiles,profileNames,cityLabels,userStageLabels,verticalLabels,userInterestLabels,storageWarnings,scoreCard,rankedCards,updateCard,updateProfile,validateCard,validateProfile};
})();
