import { callAiApi, toast } from '../utils/ai.js';

export function mountBody(root){
  root.innerHTML = `
    <div class="pad">
      <h2>Тело — тренировки и питание</h2>
      <p class="muted">Введите параметры. Если «Желаемый вес» пуст, мы предложим ориентир (ИМТ ≈ 22.5).</p>
      <form class="form" id="bodyForm">
        <div class="row">
          <div>
            <label>Возраст, лет</label>
            <input type="number" id="age" min="10" max="100" placeholder="Напр. 32" required>
          </div>
          <div>
            <label>Пол</label>
            <select id="sex" required>
              <option value="female">Женский</option>
              <option value="male">Мужской</option>
            </select>
          </div>
        </div>
        <div class="row">
          <div>
            <label>Рост, см</label>
            <input type="number" id="height" min="120" max="230" placeholder="Напр. 170" required>
          </div>
          <div>
            <label>Вес, кг</label>
            <input type="number" id="weight" min="30" max="300" placeholder="Напр. 72" required>
          </div>
        </div>
        <div class="row">
          <div>
            <label>Желаемый вес, кг (автодополнение)</label>
            <input type="number" id="target" min="30" max="300" placeholder="Оставьте пустым — посоветуем">
          </div>
          <div>
            <label>Активность</label>
            <select id="activity">
              <option value="1.2">Минимальная</option>
              <option value="1.375">Лёгкая (1–3 трен/нед)</option>
              <option value="1.55" selected>Средняя (3–5 трен/нед)</option>
              <option value="1.725">Высокая (6–7 трен/нед)</option>
            </select>
          </div>
        </div>
        <div class="actions">
          <button class="btn primary" type="submit">Сгенерировать рекомендации ИИ</button>
          <button class="btn ghost" type="button" id="autoBtn">Авто‑цель по ИМТ</button>
        </div>
      </form>
      <div class="kpi" id="bodyKpi" aria-live="polite" style="margin-top:12px"></div>
      <div class="art" style="margin-top:12px">
        <img src="./assets/body.svg" alt="Иллюстрация тренировок и питания">
      </div>
      <div class="card" style="margin:14px">
        <div class="pad">
          <h3>Ваш персональный план</h3>
          <div id="bodyResult" class="result">Заполните форму и нажмите «Сгенерировать».</div>
        </div>
      </div>
    </div>
  `;

  const bodyRes = root.querySelector('#bodyResult');
  const bodyKpi = root.querySelector('#bodyKpi');

  function suggestTargetWeight(heightCm){
    const h = Number(heightCm)/100; if(!h) return '';
    return Math.round(22.5 * h * h);
  }
  root.querySelector('#autoBtn').addEventListener('click', ()=>{
    const h = root.querySelector('#height').value;
    const val = suggestTargetWeight(h);
    if(val){ root.querySelector('#target').value = val; toast('Желаемый вес: ~'+val+' кг'); }
  });

  function calcMetrics({age, sex, height, weight, activity}){
    const h = Number(height), w = Number(weight), a = Number(age), af = Number(activity);
    const bmi = w / Math.pow(h/100, 2);
    const s = sex === 'male' ? 5 : -161; // Mifflin-St Jeor
    const bmr = Math.round(10*w + 6.25*h - 5*a + s);
    const tdee = Math.round(bmr * af);
    return {bmi: Number(bmi.toFixed(1)), bmr, tdee};
  }
  function renderKpi({bmi,bmr,tdee}){
    bodyKpi.innerHTML = `
      <div class="tile"><b>ИМТ</b><span>${bmi}</span></div>
      <div class="tile"><b>BMR</b><span>${bmr} ккал</span></div>
      <div class="tile"><b>TDEE</b><span>${tdee} ккал</span></div>
    `;
  }

  function localBodyAI(input){
    const {age, sex, height, weight, target, activity} = input;
    const {bmi,bmr,tdee} = calcMetrics(input);
    const kcal = Math.max(1200, tdee - (weight>target?350:0) + (weight<target?250:0));

    const train = [];
    if(bmi>=27) train.push('3× силовые 30–40 мин (фулл‑боди), 2× LISS 40–60 мин.');
    else if(bmi>=24) train.push('3–4× силовые 45 мин (сплит), 1–2× интервалы 15–20 мин, 8–10k шагов.');
    else train.push('3× силовые 30 мин, 2× кардио 20–30 мин, шаги 8–12k.');
    if(activity<=1.2) train.push('Старт: ходьба 20–30 мин/день + мини‑тренировки 20 мин.');

    const protein = Math.round(Math.max(1.6, Math.min(2.2, (target||weight)/(height/100))) * weight);

    const meal = [
      'Каждый приём: белок + клетчатка + сложные углеводы + немного жиров.',
      'Завтрак: омлет/тофу + овощи; овсянка/йогурт без сахара + ягоды.',
      'Обед: курица/рыба/индейка/тофу + крупа (рис/булгур/гречка) + салат.',
      'Ужин: белок + овощи; при вечерней тренировке добавьте углеводы.',
      'Снеки: творог/протеиновый йогурт/орехи/фрукты.'
    ];

    const rec = `👤 Параметры: ${age} лет, ${sex==='male'?'муж':'жен'}, ${height} см, ${weight} кг${target?`, цель ${target} кг`:''}.

⚖️ ИМТ: ${bmi}. Ориентир калорий: ~${kcal} ккал/день (TDEE ${tdee}). Белок: ~${protein} г/день.

🏋️ Тренировки:
• ${train.join('\n• ')}

🥗 Питание:
• ${meal.join('\n• ')}

💡 Советы:
• Взвешивайтесь 1–2×/нед, следите за талией.
• Сон 7–9 ч, вода 30–35 мл/кг.
• Прогрессируйте нагрузки на 5–10% каждые 2 недели.`;

    return {text: rec};
  }

  root.querySelector('#bodyForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const age = root.querySelector('#age').value;
    const sex = root.querySelector('#sex').value;
    const height = root.querySelector('#height').value;
    const weight = root.querySelector('#weight').value;
    let target = root.querySelector('#target').value;
    const activity = root.querySelector('#activity').value;
    if(!target){ target = suggestTargetWeight(height); root.querySelector('#target').value = target; }
    const metrics = calcMetrics({age,sex,height,weight,activity}); renderKpi(metrics);

    try{
      const useApi = document.getElementById('aiApi').checked;
      if(useApi){
        const prompt = `Сгенерируй краткий персональный план тренировок и питания для: возраст ${age}, пол ${sex}, рост ${height} см, вес ${weight} кг, цель ${target} кг, активность ${activity}. Укажи ИМТ, целевые калории и 5–7 конкретных рекомендаций.`;
        const text = await callAiApi(prompt);
        bodyRes.textContent = text.trim();
      } else {
        const {text} = localBodyAI({age,sex,height,weight,target,activity});
        bodyRes.textContent = text;
      }
    } catch(err){
      bodyRes.textContent = 'Не удалось получить ответ ИИ. Проверьте подключение API или используйте локальный генератор.';
    }
  });
}
