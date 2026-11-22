(() => {
  const {interestGroups,interestLabels,presaleGroups,presaleVerticalLabels}=window.userSchema;
  const {geographyFields,geographyLabels}=window.cardSchema;
  const {completeDestination}=window.cardFields;
  const icon=(name,className='')=>window.appUI.icon(name,className);
  const groupIcons={purpose:'sun',stay:'hotel',companions:'users',routes:'compass',outdoors:'mountain',food:'utensils',culture:'landmark',occasions:'calendar',logistics:'train',budget:'wallet'};
  const esc=value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function selectedMarkup(selected, terms) {
    return selected.map(id=>`<button class="picked-interest" type="button" data-remove-interest="${esc(id)}" aria-label="Убрать ${esc(terms.item)}: ${esc(interestLabels[id])}">${esc(interestLabels[id])}${icon('cross-small')}</button>`).join('');
  }
  function interestPicker(selected, terms = {item:"интерес", choose:"Выбрать интересы", search:"Поиск интересов", placeholder:"Найти интерес…"}) {
    return `<div class="profile-interest-picker" data-item="${esc(terms.item)}"><div class="profile-picked-interests">${selectedMarkup(selected, terms)}</div>
      <details class="interest-picker-panel"><summary>${icon('heart')}${esc(terms.choose)} <span data-interest-total>${selected.length}</span>${icon('chevron','picker-chevron')}</summary>
        <label class="interest-picker-search">${icon('search')}<span class="sr-only">${esc(terms.search)}</span><input type="search" data-interest-search placeholder="${esc(terms.placeholder)}"></label>
        <div class="interest-picker-options">${interestGroups.map(group=>`<fieldset data-interest-group><legend>${icon(groupIcons[group.id])}${esc(group.label)}</legend><div class="checkbox-chips">${group.values.map(([id,label])=>`<label data-interest-option><input type="checkbox" name="interests" value="${esc(id)}" ${selected.includes(id)?'checked':''}><span>${esc(label)}</span></label>`).join('')}</div></fieldset>`).join('')}<p data-interest-empty hidden>Ничего не найдено</p></div>
      </details></div>`;
  }
  function bindInterestPicker(root,onChange) {
    function update(selected) {
      root.querySelector('.profile-picked-interests').innerHTML=selectedMarkup(selected,{item:root.dataset.item});
      root.querySelector('[data-interest-total]').textContent=selected.length;
      for(const input of root.querySelectorAll('input[type="checkbox"]'))input.checked=selected.includes(input.value);
    }
    root.addEventListener('input',event=>{
      if(!event.target.hasAttribute('data-interest-search'))return;
      const query=event.target.value.trim().toLocaleLowerCase('ru');
      let matches=0;
      for(const group of root.querySelectorAll('[data-interest-group]')) {
        const groupMatches=group.querySelector('legend').textContent.toLocaleLowerCase('ru').includes(query);
        let count=0;
        for(const option of group.querySelectorAll('[data-interest-option]')) {
          option.hidden=!!query && !groupMatches && !option.textContent.toLocaleLowerCase('ru').includes(query);
          if(!option.hidden)count++;
        }
        group.hidden=count===0;matches+=count;
      }
      root.querySelector('[data-interest-empty]').hidden=matches>0;
    });
    root.addEventListener('change',event=>{
      if(event.target.name!=='interests')return;
      const selected=[...root.querySelectorAll('input[name="interests"]:checked')].map(input=>input.value);
      update(selected);onChange?.(selected);
    });
    root.addEventListener('click',event=>{
      const button=event.target.closest('[data-remove-interest]');if(!button)return;
      const selected=[...root.querySelectorAll('input[name="interests"]:checked')].map(input=>input.value).filter(id=>id!==button.dataset.removeInterest);
      const buttons=[...root.querySelectorAll('[data-remove-interest]')],index=buttons.indexOf(button);
      update(selected);onChange?.(selected);
      const remaining=[...root.querySelectorAll('[data-remove-interest]')];
      (remaining[Math.min(index,remaining.length-1)] || root.querySelector('summary')).focus({preventScroll:true});
    });
  }
  const dateLabel=new Intl.DateTimeFormat('ru-RU',{timeZone:'UTC',dateStyle:'medium'});
  const formatDate=value=>value ? dateLabel.format(new Date(value)) : '—';
  function presaleSummary(entry) {
    const place=Object.entries(geographyLabels).map(([level,labels])=>labels[entry.destination[level]]).filter(Boolean);
    return [...new Set(place)].join(', ') || 'Не указано';
  }
  const dateFields={tripStart:'Начало поездки',tripEnd:'Конец поездки',searchedAt:'Дата поиска'};
  const blankPresale={destination:completeDestination({}),verticals:[],tripStart:'',tripEnd:'',searchedAt:''};
  function presaleRow(entry) {
    const geography=Object.entries(geographyFields).map(([level,label])=>`
      <label>${label}<select data-destination="${level}" aria-label="${label} назначения">
        <option value="">Не указан</option>${Object.entries(geographyLabels[level]).map(([value,title])=>
          `<option value="${value}" ${entry.destination[level]===value?'selected':''}>${esc(title)}</option>`).join('')}
      </select></label>`).join('');
    const verticals=presaleGroups.map(([label,keys])=>`<optgroup label="${label}">${keys.map(key=>
      `<option value="${key}" ${entry.verticals.includes(key)?'selected':''}>${esc(presaleVerticalLabels[key])}</option>`).join('')}</optgroup>`).join('');
    return `<section class="presale-entry" data-presale>
      <div class="presale-head"><span class="presale-title" data-presale-title></span><button type="button" class="icon-button" data-remove-presale aria-label="Удалить пресейл">${icon('cross-small')}</button></div>
      <label>Вертикали<select multiple data-presale-verticals data-empty-label="Не определены">${verticals}</select></label>
      <div class="presale-geo" role="group" aria-label="География назначения">${geography}</div>
      <div class="presale-dates">${Object.entries(dateFields).map(([key,label])=>
        `<label>${label}<input type="date" data-presale-date="${key}" value="${esc(entry[key])}"></label>`).join('')}</div>
    </section>`;
  }
  function presaleEditor(entries) {
    return `<fieldset class="presale-fieldset"><legend>Пресейлы</legend><div data-presale-list>${entries.map(presaleRow).join('')}</div>
      <p class="field-hint" data-no-presales>Не определены</p>
      <button type="button" class="secondary-button" data-add-presale>Добавить пресейл</button></fieldset>`;
  }
  function readPresales(root) {
    return [...root.querySelectorAll('[data-presale]')].map(row=>({
      destination:Object.fromEntries([...row.querySelectorAll('[data-destination]')].map(select=>[select.dataset.destination,select.value])),
      verticals:[...row.querySelector('[data-presale-verticals]').selectedOptions].map(option=>option.value),
      ...Object.fromEntries([...row.querySelectorAll('[data-presale-date]')].map(input=>[input.dataset.presaleDate,input.value])),
    }));
  }
  function bindPresales(root,onChange) {
    function refresh() {
      const entries=readPresales(root);
      for (const [index,row] of [...root.querySelectorAll('[data-presale]')].entries()) {
        row.querySelector('[data-presale-title]').textContent=`Куда · ${presaleSummary(entries[index])}`;
        row.querySelector('[data-remove-presale]').setAttribute('aria-label',`Удалить пресейл ${index+1}`);
      }
      root.querySelector('[data-no-presales]').hidden=entries.length>0;
      return entries;
    }
    const addButton=root.querySelector('[data-add-presale]');
    root.addEventListener('click',event=>{
      const remove=event.target.closest('[data-remove-presale]');
      if (event.target===addButton) {
        const list=root.querySelector('[data-presale-list]');
        list.insertAdjacentHTML('beforeend',presaleRow(blankPresale));
        window.appUI.enhanceSelects(list.lastElementChild);
        list.lastElementChild.querySelector('[role="combobox"]').focus();
      } else if (remove) {
        remove.closest('[data-presale]').remove();
        addButton.focus();
      } else return;
      const entries=refresh();
      onChange?.(entries);
    });
    root.addEventListener('change',event=>{
      const row=event.target.closest('[data-presale]');
      if (!row) return;
      const {destination}=event.target.dataset;
      if (destination==='city' && event.target.value) {
        const place=completeDestination({city:event.target.value});
        row.querySelector('[data-destination="region"]').value=place.region;
        row.querySelector('[data-destination="country"]').value=place.country;
        window.appUI.enhanceSelects(row);
      }
      if (destination==='region' && event.target.value && !row.querySelector('[data-destination="city"]').value) {
        const place=completeDestination({region:event.target.value});
        if (place.country) row.querySelector('[data-destination="country"]').value=place.country;
        window.appUI.enhanceSelects(row);
      }
      const entries=refresh();
      onChange?.(entries);
    });
    refresh();
  }
  window.profileUI={interestPicker,bindInterestPicker,presaleEditor,bindPresales,readPresales,presaleSummary,formatDate};
})();
