export function mountTabs(root, labels){
  root.innerHTML = labels.map((lab,i)=>`<button class="tabbtn" role="tab" aria-selected="${i===0}" data-tab="${['body','spirit','mind'][i]}">${lab}</button>`).join('');
  const panes = Array.from(document.querySelectorAll('[data-pane]'));
  function select(t){
    root.querySelectorAll('.tabbtn').forEach(b=>b.setAttribute('aria-selected', String(b.dataset.tab===t)));
    panes.forEach(p=>p.style.display = (p.dataset.pane===t)?'block':'none');
  }
  root.addEventListener('click', (e)=>{
    const btn = e.target.closest('.tabbtn'); if(!btn) return;
    select(btn.dataset.tab);
  });
  select('body');
}
