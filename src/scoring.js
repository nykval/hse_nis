(() => {
  const {cards}=window.feedData;
  const {ticketVerticals,stageLabels,interestLabels,presaleVerticalLabels}=window.userSchema;
  const {geographyPlaces,completeDestination}=window.cardFields;
  const weights={geography:50,stage:30,topics:15,vertical:5};
  const adjustments={
    sameMaterial:{label:'Одинаковый тип материала подряд',value:-5},
    expired:{label:'Истёк срок актуальности',value:-80},
    fresh:{label:'Новая карточка',value:10},
    wide:{label:'Две большие карточки подряд',value:-5},
  };
  const freshnessDays=7;
  const day=86400000;
  const dateFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'});
  const isLargeCard=item=>item.width>item.height;

  function placeScore(a,b) {
    if (!a.country || a.country!==b.country) return 0;
    if (!a.region || a.region!==b.region) return 0.2;
    return a.city && a.city===b.city ? 1 : 0.5;
  }

  function geographyScore(places,destinations) {
    return Math.min(1,places.reduce((sum,place)=>
      sum+destinations.reduce((best,destination)=>Math.max(best,placeScore(place,destination)),0),0));
  }

  function topicScore(topics,interests) {
    const uniqueTopics=new Set(topics);
    if (!uniqueTopics.size || !interests.size) return 0;
    const matches=[...uniqueTopics].filter(topic=>interests.has(topic)).length;
    return (matches/uniqueTopics.size+matches/interests.size)/2;
  }

  function verticalPair(card,user) {
    if (card==='none' || user==='none') return 0;
    if (card===user) return 1;
    if (!ticketVerticals.includes(card)) return 0;
    if (user==='all_tickets') return 0.6;
    if (!ticketVerticals.includes(user)) return 0;
    return [card,user].includes('train') && [card,user].includes('suburban') ? 0.5 : 0.25;
  }

  function verticalScore(verticals,presales) {
    return Math.min(1,[...new Set(verticals)].reduce((sum,vertical)=>
      sum+presales.reduce((total,user)=>total+verticalPair(vertical,user),0),0));
  }

  function effectiveCurrency(fields,today=dateFormat.format(new Date())) {
    return fields.validUntil && fields.validUntil<today ? 'expired' : fields.currency;
  }

  function baseScore(item,context) {
    const f=item.fields;
    const {today,destinations,interests,verticals,stage}=context;
    const parts=[
      {label:'География', max:weights.geography, value:item.geographyRole==='origin' ? 0 : weights.geography*geographyScore(geographyPlaces(f.geography),destinations)},
      {label:'Стадия путешествия', max:weights.stage, value:!stage || f.tripStatuses.includes(stage) ? weights.stage : 0},
      {label:'Темы и интересы', max:weights.topics, value:weights.topics*topicScore(f.topics,interests)},
      {label:'Вертикали', max:weights.vertical, value:weights.vertical*verticalScore(f.vertical,verticals)},
    ];
    const modifiers=[];
    const expired=effectiveCurrency(f,today)==='expired';
    if (expired) modifiers.push(adjustments.expired);
    const age=Date.parse(today)-Date.parse(f.publishedAt);
    if (!expired && age>=0 && age<freshnessDays*day) modifiers.push(adjustments.fresh);
    const base=parts.reduce((sum,part)=>sum+part.value,0);
    return {base,parts,modifiers,score:base+modifiers.reduce((sum,part)=>sum+part.value,0)};
  }

  function neighborAdjustments(item,previous,fullWidth) {
    if (!previous) return [];
    const parts=[];
    if (item.fields.materialType===previous.fields.materialType) parts.push(adjustments.sameMaterial);
    if (fullWidth && previous.fullWidth) parts.push(adjustments.wide);
    return parts;
  }

  function scoreContext(profile,today) {
    const presales=Array.isArray(profile?.presales) ? profile.presales : [];
    const uniqueValues=(values,labels)=>[...new Set((Array.isArray(values) ? values : [])
      .filter(value=>Object.hasOwn(labels,value)))];
    const stage=profile?.stage!=='none' && Object.hasOwn(stageLabels,profile?.stage) ? profile.stage : '';
    const interests=new Set(uniqueValues(profile?.interests,interestLabels));
    const destinations=presales.filter(Boolean)
      .map(entry=>completeDestination(entry.destination || {}))
      .filter(place=>place.city || place.region || place.country);
    // Repeated searches for the same service are one preference, not extra weight.
    const verticals=uniqueValues(presales.flatMap(entry=>entry?.verticals || []),presaleVerticalLabels);
    return {
      today,stage,interests,destinations,verticals,
      hasSignals:Boolean(stage || interests.size || destinations.length || verticals.length),
    };
  }

  function sourceLayout(items) {
    let needsPartner=false;
    return items.map((item,index)=>{
      const next=items[index+1];
      const fullWidth=isLargeCard(item) || (!needsPartner && (!next || isLargeCard(next)));
      needsPartner=!fullWidth && !needsPartner;
      return {...item,fullWidth};
    });
  }

  function rankedCards(profile,today=dateFormat.format(new Date())) {
    const context=scoreContext(profile,today);
    // Without user context, editorial modifiers must not reorder the source feed.
    if (!context.hasSignals) return sourceLayout(cards).map(item=>({
      ...item,base:0,parts:[],modifiers:[],score:0,personalizationApplied:false,
    }));
    const remaining=cards.map(item=>({...item,...baseScore(item,context)}));
    const ranked=[];
    let verticalsLeft=cards.filter(item=>!isLargeCard(item)).length;
    let needsPartner=false;
    while (remaining.length) {
      const previous=ranked.at(-1);
      let bestIndex=0;
      let bestScore=-Infinity;
      let bestAdjustments=[];
      // Remaining cards stay in source order, which breaks ties.
      for (const [index,item] of remaining.entries()) {
        const wide=isLargeCard(item);
        if (needsPartner && wide) continue;
        const fullWidth=wide || (!needsPartner && verticalsLeft===1);
        const neighbors=neighborAdjustments(item,previous,fullWidth);
        const score=item.score+neighbors.reduce((sum,part)=>sum+part.value,0);
        if (score>bestScore+1e-9) {
          bestIndex=index;
          bestScore=score;
          bestAdjustments=neighbors;
        }
      }
      const [best]=remaining.splice(bestIndex,1);
      const wide=isLargeCard(best);
      const fullWidth=wide || (!needsPartner && verticalsLeft===1);
      ranked.push({...best,score:bestScore,modifiers:[...best.modifiers,...bestAdjustments],
        personalizationApplied:true,fullWidth,completesRow:needsPartner});
      if (!wide) verticalsLeft--;
      needsPartner=!fullWidth && !needsPartner;
    }
    return ranked;
  }

  window.feedScoring={rankedCards,sourceLayout,isLargeCard,effectiveCurrency,weights,adjustments,freshnessDays};
})();
