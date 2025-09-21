export async function callAiApi(prompt){
  const resp = await fetch('/api/ai', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ prompt })
  });
  if(!resp.ok) throw new Error('AI API error');
  const data = await resp.json();
  return data.text || '';
}
export function toast(msg){
  const el = document.createElement('div');
  el.textContent = msg;
  el.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:9999;
    background:rgba(17,24,39,.9);color:#fff;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.15);
    box-shadow:0 10px 30px rgba(0,0,0,.4)`;
  document.body.appendChild(el); setTimeout(()=>el.remove(), 2200);
}
