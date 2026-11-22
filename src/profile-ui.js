(() => {
  const {interestGroups,interestLabels}=window.userSchema;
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
  window.profileUI={interestPicker,bindInterestPicker};
})();
