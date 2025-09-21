import { callAiApi } from '../utils/ai.js';

function hashStr(s){ let h=0; for(let i=0;i<s.length;i++){ h=(h<<5)-h+s.charCodeAt(i); h|=0 } return Math.abs(h); }
function localSpiritAI(d,t){
  const seed = hashStr(d+'T'+t);
  const types = ['Генератор','Манифестор','Проектор','Рефлектор'];
  const strategies = {
    'Генератор':'Откликаться на возможности, а не форсировать события.',
    'Манифестор':'Инициировать и заранее информировать окружающих.',
    'Проектор':'Ждать приглашений, фокус на мастерстве и направлении энергии.',
    'Рефлектор':'Давать время на решения (лунный цикл), внимательно к среде.'
  };
  const profilePairs = ['1/3','2/4','3/5','4/6','5/1','6/2'];
  const auths = ['Эмоциональный','Сакральный','Селезёночный','Эго','Самопроецирующийся','Лунный'];
  const type = types[ seed % types.length ];
  const profile = profilePairs[ (seed>>2) % profilePairs.length ];
  const auth = auths[ (seed>>3) % auths.length ];
  const centers = ['Коронный','Аджна','Горло','G-центр','Сердечный','Селезёнка','Сакрал','Солнечное сплетение','Корневой'];
  const defined = centers.filter((_,i)=> ((seed>>i)&1)===1);
  return `Тип: ${type}
Профиль: ${profile}
Авторитет: ${auth}
Определённые центры: ${defined.join(', ') || '—'}

Рекомендации:
• ${strategies[type]}
• Баланс профиля ${profile}: исследование/эксперименты и устойчивые связи.
• Следите за эмоциональным фоном и качеством окружения.`;
}

export function mountSpirit(root){
  root.innerHTML = `
    <div class="pad">
      <h2>Дух — «Дизайн человека» (развлекательный)</h2>
      <p class="muted">Укажите дату и время рождения. Это развлекательный контент, не научный совет.</p>
      <form class="form" id="spiritForm">
        <div class="row">
          <div><label>Дата рождения</label><input type="date" id="dob" required></div>
          <div><label>Время рождения</label><input type="time" id="tob" required></div>
        </div>
        <div class="actions">
          <button class="btn primary" type="submit">Показать мой дизайн</button>
        </div>
      </form>
      <div class="art" style="margin-top:12px">
        <img src="./assets/spirit.svg" alt="Схема бодиграфа">
      </div>
      <div class="card" style="margin:14px">
        <div class="pad">
          <h3>Ваш профиль</h3>
          <div id="spiritResult" class="result">Рассчитаем после ввода даты и времени.</div>
        </div>
      </div>
    </div>
  `;

  const res = root.querySelector('#spiritResult');
  root.querySelector('#spiritForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const d = root.querySelector('#dob').value;
    const t = root.querySelector('#tob').value;
    try{
      const useApi = document.getElementById('aiApi').checked;
      if(useApi){
        const prompt = `Дай краткое интерпретативное описание "дизайна человека" (развлекательное) по дате ${d} и времени ${t}: тип, профиль, авторитет, 3–5 рекомендаций.`;
        const text = await callAiApi(prompt);
        res.textContent = text.trim();
      } else {
        res.textContent = localSpiritAI(d,t);
      }
    } catch(err){
      res.textContent = 'Не удалось получить ответ ИИ. Проверьте подключение API или используйте локальный генератор.';
    }
  });
}
