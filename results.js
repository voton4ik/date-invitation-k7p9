'use strict';
(() => {
  const API = 'https://date-response-k7p9.nimblepaver128.chatgpt.site/api/results';
  const key = new URLSearchParams(location.hash.slice(1)).get('key');
  const status = document.querySelector('#results-status');
  const refresh = document.querySelector('#refresh-results');
  const card = document.querySelector('#saved-choice');
  const history = document.querySelector('#response-history');
  const formatDate = value => new Intl.DateTimeFormat('ru-RU',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
  let loading = false;

  async function load() {
    if (loading) return;
    if (!key || !/^[0-9a-f]{64}$/.test(key)) {
      status.textContent = 'Открой личную ссылку из нашего чата: в ней есть ключ для просмотра ответа.';
      refresh.disabled = true;
      return;
    }
    loading = true;
    refresh.disabled = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(API,{headers:{Authorization:`Bearer ${key}`},credentials:'omit',cache:'no-store',signal:controller.signal});
      if (response.status === 401) throw new Error('key');
      if (!response.ok) throw new Error('network');
      const data = await response.json();
      status.textContent = data.choice ? 'Вот последний сохранённый выбор ♡' : data.accepted ? 'Она нажала «Да» ♡ Ресторан пока не выбран.' : 'Ответов пока нет. Здесь появится согласие и выбранный ресторан.';
      card.hidden = !data.choice;
      if (data.choice) {
        document.querySelector('#saved-name').textContent = `«${data.choice.name}»`;
        document.querySelector('#saved-time').textContent = data.choice.time;
        document.querySelector('#saved-address').textContent = data.choice.address;
        document.querySelector('#saved-at').textContent = `Сохранено ${formatDate(data.choice.savedAt)}`;
      }
      history.replaceChildren();
      for (const event of data.events) {
        const item = document.createElement('li');
        const label = document.createElement('span');
        label.textContent = event.type === 'selected' ? `Выбрала «${event.restaurant.name}» — ${event.restaurant.time}` : 'Нажала «Да»';
        const time = document.createElement('time');
        time.dateTime = event.savedAt;
        time.textContent = formatDate(event.savedAt);
        item.append(label,time);
        history.append(item);
      }
      document.querySelector('#history-section').hidden = !data.events.length;
    } catch (error) {
      status.textContent = error.message === 'key' ? 'Ключ не подошёл. Открой полную личную ссылку из нашего чата.' : 'Не получилось обновить ответ. Нажми «Обновить» чуть позже. Это не означает, что ответа нет.';
    } finally {
      clearTimeout(timeout);
      loading = false;
      refresh.disabled = false;
    }
  }
  refresh.addEventListener('click',load);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) load();});
  setInterval(()=>{if(!document.hidden) load();},15000);
  load();
})();
