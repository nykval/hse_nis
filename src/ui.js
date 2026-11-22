(() => {
  const paths={
    pencil:'<path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    chevron:'<path d="m7 10 5 5 5-5"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    'cross-small':'<path d="m6 6 12 12M6 18 18 6"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    'map-pin':'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-14 5h3m4 0h3"/>',
    layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    heart:'<path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.2a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-9.4a5.5 5.5 0 0 0 0-7.8Z"/>',
    train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 10h14M9 3v7M8 18l-2 3m10-3 2 3M8 14h1m6 0h1"/>',
    flight:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="m22 2-11 11"/>',
    hotel:'<path d="M3 19V7m18 12V9M3 15h18M7 9h4a3 3 0 0 1 3 3v3M3 9h4v6M14 9h4a3 3 0 0 1 3 3"/>',
    auto:'<path d="m5 7 2-4h10l2 4 2 3v8H3v-8zM3 10h18M6 14h2m8 0h2M5 18v3m14-3v3"/>',
    bus:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 11h16M12 3v8M7 15h1m8 0h1M7 19v2m10-2v2"/>',
    tours:'<path d="M4 21V3m0 1h16l-4 5 4 5H4"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    video:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 8 6 4-6 4z"/>',
    story:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M9 18h6"/>',
    landing:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18m-13 5h8m-8 3h5"/>',
    document:'<path d="M6 3h8l4 4v14H6zm8 0v5h4M9 12h6m-6 4h6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    tag:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8" cy="8" r=".8"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    'settings-sliders':'<path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    'magic-wand':'<path d="m4 20 12-12 4 4L8 24M14 10l4 4M5 3v4m-2-2h4m13-4v4m-2-2h4M3 12v4m-2-2h4" transform="translate(0 -2)"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    'book-open':'<path d="M12 5v16M3 4h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3Z"/>',
    play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    users:'<circle cx="9" cy="8" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3m0-16a3 3 0 0 1 0 6m3 10v-3a6 6 0 0 0-2-4"/>',
    mountain:'<path d="m2 20 7-15 4 8 3-6 6 13Zm4-9 3 2 2-2"/>',
    utensils:'<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18M20 3c-4 2-5 7-5 10h5m0-10v18"/>',
    landmark:'<path d="m3 8 9-5 9 5ZM5 11v7m7-7v7m7-7v7M3 21h18"/>',
    wallet:'<path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v11H5a3 3 0 0 1-3-3V6m18 7h-5v4h5"/>',
  };
  const esc=value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=(name,className='')=>`<svg class="ui-icon ${esc(className)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name==='bed'?'hotel':name==='suburban'?'train':name] || paths.layers}</svg>`;
  const controls=new WeakMap();let active=null,sequence=0;
  function enhanceSelects(root=document) {
    if(active && (!active.host.isConnected || active.host.closest('[hidden]')))active.close(false);
    for(const select of root.querySelectorAll('select')) {
      if(controls.has(select)){controls.get(select).sync();continue;}
      const host=document.createElement('div');host.className='custom-select';
      const labels=[...(select.labels || [])];
      const caption=select.getAttribute('aria-label') || [...(labels[0]?.childNodes || [])].filter(node=>!node.contains?.(select)).map(node=>node.textContent).join(' ').trim() || 'Выбор';
      const trigger=document.createElement('button');trigger.type='button';trigger.className='custom-select-trigger';trigger.id=`app-select-${++sequence}`;
      trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
      const menu=document.createElement('div');menu.className='custom-select-menu';menu.hidden=true;menu.setAttribute('popover','manual');
      const searchable=select.options.length>8;
      menu.innerHTML=`${searchable?`<label class="custom-select-search">${icon('search')}<input type="search" placeholder="Поиск…" aria-label="Поиск: ${esc(caption)}"></label>`:''}<div class="custom-select-options" role="listbox" id="${trigger.id}-options" aria-label="${esc(caption)}" ${select.multiple?'aria-multiselectable="true"':''}></div><p class="custom-select-empty" hidden>Ничего не найдено</p>`;
      const list=menu.querySelector('[role="listbox"]'),search=menu.querySelector('input');
      trigger.setAttribute('aria-controls',list.id);
      select.before(host);host.append(select,trigger,menu);
      for(const label of labels)if(label.htmlFor===select.id)label.htmlFor=trigger.id;
      select.hidden=true;select.tabIndex=-1;select.setAttribute('aria-hidden','true');
      const selected=()=>[...select.selectedOptions];
      const isReal=option=>option.value!==select.dataset.exclusiveValue;
      const checkboxes=select.multiple || select.hasAttribute('data-checkbox');
      function renderOptions() {
        const focused=list.contains(document.activeElement)?document.activeElement.closest('[data-option-index]')?.dataset.optionIndex:null;
        const query=(search?.value || '').trim().toLocaleLowerCase('ru');
        const groups=new Map();
        for(const option of select.options) {
          const group=option.parentElement.tagName==='OPTGROUP'?option.parentElement.label:'';
          if(option.hidden || (query && ![option.textContent,group].some(text=>text.toLocaleLowerCase('ru').includes(query))))continue;
          if(!groups.has(group))groups.set(group,[]);
          groups.get(group).push(`<button type="button" class="custom-select-option" role="option" tabindex="-1" data-option-index="${option.index}" aria-selected="${option.selected}" ${option.disabled?'disabled':''}><span>${esc(option.textContent)}</span><span aria-hidden="true" class="select-option-check ${checkboxes?'is-checkbox':''}">${option.selected?icon('check'):''}</span></button>`);
        }
        list.innerHTML=[...groups].map(([group,options])=>group
          ? `<div role="group" aria-label="${esc(group)}"><div class="custom-select-group" aria-hidden="true">${esc(group)}</div>${options.join('')}</div>`
          : options.join('')).join('');
        menu.querySelector('.custom-select-empty').hidden=groups.size>0;
        if(focused!=null)list.querySelector(`[data-option-index="${focused}"]`)?.focus({preventScroll:true});
      }
      function sync() {
        const picked=selected();const real=select.multiple?picked.filter(isReal):picked;
        const text=real.length?real[0].textContent:(select.dataset.emptyLabel || picked[0]?.textContent || 'Не выбрано');
        trigger.innerHTML=`<span class="custom-select-value">${esc(text)}</span>${real.length>1?`<span class="select-value-count">+${real.length-1}</span>`:''}${icon('chevron','select-chevron')}`;
        trigger.setAttribute('aria-label',`${caption}: ${real.length?real.map(o=>o.textContent).join(', '):text}`);
        trigger.disabled=select.disabled;renderOptions();
      }
      function position() {
        if(menu.hidden)return;
        const rect=trigger.getBoundingClientRect(),spaceBelow=innerHeight-rect.bottom-12,spaceAbove=rect.top-12;
        if(rect.bottom<0 || rect.top>innerHeight){close(false);return;}
        const below=spaceBelow>=Math.min(240,spaceAbove);
        menu.style.width=`${Math.min(Math.max(rect.width,220),innerWidth-24)}px`;
        menu.style.maxHeight=`${Math.max(80,Math.min(360,below?spaceBelow:spaceAbove))}px`;
        const height=menu.getBoundingClientRect().height;
        menu.style.left=`${Math.max(12,Math.min(rect.left,innerWidth-menu.getBoundingClientRect().width-12))}px`;
        menu.style.top=`${below?rect.bottom+6:Math.max(6,rect.top-height-6)}px`;
      }
      function close(focus=true) {
        if(menu.hidden)return;
        if(menu.hidePopover && menu.matches(':popover-open'))menu.hidePopover();menu.hidden=true;
        trigger.setAttribute('aria-expanded','false');host.classList.remove('is-open');
        if(active?.select===select)active=null;if(focus && trigger.isConnected)trigger.focus({preventScroll:true});
      }
      function open(focusSearch=true) {
        if(active?.select!==select)active?.close(false);
        if(search)search.value='';sync();menu.hidden=false;
        if(menu.showPopover)menu.showPopover();
        host.classList.add('is-open');trigger.setAttribute('aria-expanded','true');
        active={select,host,menu,trigger,close,position};position();
        if(search && focusSearch)search.focus({preventScroll:true});
        else (list.querySelector('[aria-selected="true"]') || list.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
      }
      trigger.addEventListener('click',()=>menu.hidden?open():close());
      menu.addEventListener('click',event=>{
        const button=event.target.closest('[data-option-index]');if(!button || button.disabled)return;
        const option=select.options[Number(button.dataset.optionIndex)];
        if(select.multiple) {
          const exclusive=select.dataset.exclusiveValue;
          if(option.value===exclusive){for(const o of select.options)o.selected=o===option;}
          else {
            option.selected=!option.selected;
            const none=[...select.options].find(o=>o.value===exclusive);
            if(none)none.selected=![...select.selectedOptions].some(isReal);
          }
        } else {select.value=option.value;close();}
        select.dispatchEvent(new Event('change',{bubbles:true}));
        if(select.multiple) {
          list.querySelector(`[data-option-index="${option.index}"]`)?.focus({preventScroll:true});
          position();
        }
      });
      select.addEventListener('change',sync);
      search?.addEventListener('input',()=>{renderOptions();position();});
      host.addEventListener('keydown',event=>{
        if(event.key==='Escape' && !menu.hidden){event.preventDefault();event.stopPropagation();close();return;}
        if(event.key==='Tab' && !menu.hidden){close();return;}
        if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
        if(event.target===search && ['Home','End'].includes(event.key))return;
        event.preventDefault();
        if(menu.hidden){open(false);return;}
        const items=[...list.querySelectorAll('button:not(:disabled)')];if(!items.length)return;
        const index=items.indexOf(document.activeElement);
        const next=event.key==='Home'?0:event.key==='End'?items.length-1:event.key==='ArrowDown'?(index+1)%items.length:index<=0?items.length-1:index-1;
        items[next].focus({preventScroll:true});items[next].scrollIntoView({block:'nearest'});
      });
      controls.set(select,{sync,close});sync();
    }
  }
  document.addEventListener('pointerdown',event=>{if(active && !active.host.contains(event.target))active.close(false);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && active){event.preventDefault();event.stopPropagation();active.close();}},true);
  document.addEventListener('scroll',event=>{if(active && !active.menu.contains(event.target))active.position();},true);
  window.addEventListener('resize',()=>active?.position());
  document.addEventListener('close',event=>{if(active && event.target.contains(active.host))active.close(false);},true);
  window.appUI={icon,enhanceSelects};
})();
