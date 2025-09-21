import { callAiApi } from '../utils/ai.js';

function localMindAI(interests, goals){
  const tasks30 = [
    'Ежедневно 25–40 мин глубокой работы по ключевому навыку.',
    '2 мини‑проекта: повторить по гайду и оформить в портфолио.',
    '1 публичный пост/неделю с разбором прогресса.',
    'Система заметок (Zettelkasten/Obsidian/Notion).'
  ];
  const tasks90 = [
    'Один значимый проект (MVP) — выложить публично.',
    '1 курс + 1 книга в теме с конспектом.',
    'Нетворкинг: 10 целевых контактов, 3 созвона.',
    'Ретроспектива и корректировка плана.'
  ];
  return `Интересы: ${interests}
Цели: ${goals}

Фокус‑области (ИИ):
• Основной трек: 5×/нед по 60–90 мин.
• Поддерживающий трек: 2×/нед по 60 мин.

План на 30 дней:
• ${tasks30.join('\n• ')}

План на 90 дней:
• ${tasks90.join('\n• ')}

Метрики:
• 3–5 KPI (кол-во сессий, выполненные модули, публикации).
• Еженедельный обзор по воскресеньям.`;
}

export function mountMind(root){
  root.innerHTML = `
    <div class="pad">
      <h2>Разум — интересы и траектория развития</h2>
      <p class="muted">Опишите интересы и изменения — получите план на 30/90 дней.</p>
      <form class="form" id="mindForm">
        <div>
          <label>Мои интересы</label>
          <textarea id="interests" rows="3" placeholder="Напр.: веб‑разработка, дизайн, языки, фитнес" required></textarea>
        </div>
        <div>
          <label>Как хочу изменить жизнь</label>
          <textarea id="goals" rows="3" placeholder="Напр.: сменить профессию, улучшить доход" required></textarea>
        </div>
        <div class="actions">
          <button class="btn primary" type="submit">Сгенерировать траекторию</button>
        </div>
      </form>
      <div class="art" style="margin-top:12px">
        <img src="./assets/mind.svg" alt="Иллюстрация идей и развития">
      </div>
      <div class="card" style="margin:14px">
        <div class="pad">
          <h3>Ваш план развития</h3>
          <div id="mindResult" class="result">Опишите интересы и цели — и получите персональный маршрут.</div>
        </div>
      </div>
    </div>
  `;

  const res = root.querySelector('#mindResult');
  root.querySelector('#mindForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const interests = root.querySelector('#interests').value.trim();
    const goals = root.querySelector('#goals').value.trim();
    try{
      const useApi = document.getElementById('aiApi').checked;
      if(useApi){
        const prompt = `Пользователь интересуется: ${interests}. Он хочет: ${goals}. Сгенерируй конкретный план на 30 и 90 дней (пункты), 3–5 KPI и еженедельные ритуалы. Тон: поддерживающий, без воды.`;
        const text = await callAiApi(prompt);
        res.textContent = text.trim();
      } else {
        res.textContent = localMindAI(interests, goals);
      }
    } catch(err){
      res.textContent = 'Не удалось получить ответ ИИ. Проверьте подключение API или используйте локальный генератор.';
    }
  });
}
