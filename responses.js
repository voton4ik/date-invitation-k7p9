'use strict';
(() => {
  const API = 'https://date-response-k7p9.nimblepaver128.chatgpt.site/api/rsvp';
  const preview = new URLSearchParams(location.search).get('preview') === '1';
  const status = document.querySelector('#response-status');
  const retry = document.querySelector('#retry-response');
  const storage = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Sending still works without browser storage. */ } }
  };
  let visitor = storage.get('invitation-visitor-v1', null);
  if (typeof visitor !== 'string' || !/^[0-9a-f-]{36}$/i.test(visitor)) {
    visitor = crypto.randomUUID();
    if (!preview) storage.set('invitation-visitor-v1', visitor);
  }
  let sequence = storage.get('invitation-sequence-v1', 0);
  if (!Number.isSafeInteger(sequence) || sequence < 0) sequence = 0;
  let pending = preview ? [] : storage.get('invitation-outbox-v1', []);
  if (!Array.isArray(pending)) pending = [];
  pending = pending.filter(item => item && typeof item.id === 'string' && ['accepted','selected'].includes(item.type));
  let sending = false;
  let retryTimer = null;
  let attempts = 0;
  let latestType = pending.at(-1)?.type || 'accepted';
  const persist = () => storage.set('invitation-outbox-v1', pending);

  function show(state) {
    retry.hidden = state !== 'error';
    status.dataset.state = state;
    if (preview) status.textContent = 'Это проверка — ответ не сохраняется.';
    else if (state === 'sending') status.textContent = 'Сохраняю твой ответ…';
    else if (state === 'error') status.textContent = 'Ответ пока не отправился. Попробуй ещё раз, когда появится связь.';
    else status.textContent = latestType === 'selected' ? 'Выбор сохранён ♡' : 'Твоё «да» сохранено. Выбирай место ♡';
  }

  async function flush() {
    if (preview || sending || !pending.length) return;
    clearTimeout(retryTimer);
    sending = true;
    show('sending');
    try {
      while (pending.length) {
        const event = pending[0];
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        try {
          const response = await fetch(API, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(event),signal:controller.signal,keepalive:true,credentials:'omit'});
          if (!response.ok) throw new Error('Save failed');
          const saved = await response.json();
          if (!saved.saved || saved.eventId !== event.id) throw new Error('Save not confirmed');
        } finally { clearTimeout(timeout); }
        pending.shift();
        persist();
      }
      attempts = 0;
      show('saved');
    } catch {
      show('error');
      if (attempts < 2) retryTimer = setTimeout(flush, ++attempts * 8000);
    } finally { sending = false; }
  }

  window.invitationResponses = {
    record(type, restaurant) {
      latestType = type;
      if (preview) { show('preview'); return; }
      const event = {id:crypto.randomUUID(),visitor,sequence:++sequence,type};
      if (type === 'selected') event.restaurant = restaurant;
      storage.set('invitation-sequence-v1', sequence);
      pending.push(event);
      persist();
      flush();
    }
  };
  retry.addEventListener('click', () => { attempts = 0; flush(); });
  window.addEventListener('online', () => { attempts = 0; flush(); });
  if (preview) {
    const label = document.createElement('p');
    label.className = 'preview-label';
    label.textContent = 'Проверка открытки · ответы не записываются';
    document.body.append(label);
  } else if (pending.length) flush();
})();
