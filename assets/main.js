(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav');
  const menu = document.querySelector('.menu-toggle');
  const closeMenu = () => { if (!nav || !menu) return; nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); };
  if (menu && nav) {
    menu.addEventListener('click', () => { const opened=nav.classList.toggle('open'); menu.setAttribute('aria-expanded',String(opened)); });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
  }
  if (!reduce && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(items => { for(const item of items) if(item.isIntersecting){item.target.classList.add('in-view');observer.unobserve(item.target);} },{threshold:.12,rootMargin:'0px 0px -18px 0px'});
    document.querySelectorAll('.reveal,.reveal-photo').forEach(el=>observer.observe(el));
  }
  const filters=[...document.querySelectorAll('[data-filter]')];
  const cards=[...document.querySelectorAll('[data-categories]')];
  for(const filter of filters) filter.addEventListener('click',()=>{
    const choice=filter.dataset.filter;
    filters.forEach(x=>{const active=x===filter;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active));});
    let order=0;
    for(const card of cards){const show=choice==='all'||card.dataset.categories.split(' ').includes(choice);card.hidden=!show;card.classList.remove('filter-enter');if(show&&!reduce){card.animate([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,delay:Math.min(order++*30,100),easing:'cubic-bezier(.23,1,.32,1)'});}}
  });
  const tabs=[...document.querySelectorAll('[data-panel]')];
  const panels=[...document.querySelectorAll('[data-content]')];
  function selectPanel(key,animate){tabs.forEach(x=>{const active=x.dataset.panel===key;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active));});panels.forEach(p=>{p.hidden=p.dataset.content!==key;if(!p.hidden&&animate&&!reduce)p.animate([{opacity:.55,transform:'translateY(6px) scale(.99)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)'});});}
  if(tabs.length&&panels.length){selectPanel(tabs[0].dataset.panel,false);tabs.forEach(t=>t.addEventListener('click',()=>selectPanel(t.dataset.panel,true)));}
  const auditExample=document.querySelector('.audit-example');
  if(auditExample){
    const choices=[...auditExample.querySelectorAll('[data-audit-step]')];
    const notes=[...auditExample.querySelectorAll('[data-audit-note]')];
    function selectAudit(key,animate){
      auditExample.dataset.auditSelected=key;
      choices.forEach(btn=>{const active=btn.dataset.auditStep===key;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));});
      notes.forEach(note=>{note.hidden=note.dataset.auditNote!==key;if(!note.hidden&&animate&&!reduce&&typeof note.animate==='function'){note.getAnimations().forEach(a=>a.cancel());note.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'cubic-bezier(.23,1,.32,1)'});}});
    }
    if(choices.length&&notes.length){selectAudit(choices[0].dataset.auditStep,false);choices.forEach(btn=>btn.addEventListener('click',()=>selectAudit(btn.dataset.auditStep,true)));}
  }
  const cost=document.getElementById('calc-cost'),profit=document.getElementById('calc-profit'),result=document.getElementById('calc-result'),unit=document.getElementById('calc-unit'),explain=document.getElementById('calc-explain');
  if(cost&&profit&&result&&unit&&explain){const fmt=new Intl.NumberFormat('ru-RU');const buttons=[...document.querySelectorAll('[data-cost]')];function update(){const c=cost.valueAsNumber,p=profit.valueAsNumber;buttons.forEach(b=>{const active=Number(b.dataset.cost)===c;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});if(!(c>0&&p>0&&Number.isFinite(c)&&Number.isFinite(p))){result.textContent='—';unit.textContent='Введите положительные суммы';explain.textContent='Укажите стоимость проекта и прибыль с заказа.';return;}const n=Math.ceil(c/p);result.textContent=fmt.format(n);unit.textContent=n%100>=11&&n%100<=14?'дополнительных заказов':n%10===1?'дополнительный заказ':n%10>=2&&n%10<=4?'дополнительных заказа':'дополнительных заказов';explain.textContent=`${fmt.format(c)} ₽ ÷ ${fmt.format(p)} ₽, округление вверх`;}
    cost.addEventListener('input',update);profit.addEventListener('input',update);buttons.forEach(b=>b.addEventListener('click',()=>{cost.value=b.dataset.cost;update();}));update();}
})();
