// Таймер "доступна до"
(function(){
  const el = document.getElementById('available-until');
  if(!el) return;
  const d = new Date(Date.now()+15*60*1000);
  el.textContent = `Оплата доступна до ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
})();

// Аккордеоны с анимацией (slide)
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-acc]').forEach((acc) => {
    const btn = acc.querySelector('[data-acc-btn]');
    const panel = acc.querySelector('[data-acc-panel]');
    if (!btn || !panel) return;

    // Инициализация
    const initiallyOpen = acc.classList.contains('acc--open');
    btn.setAttribute('aria-expanded', String(initiallyOpen));
    panel.setAttribute('aria-hidden', String(!initiallyOpen));
    panel.style.maxHeight = initiallyOpen ? panel.scrollHeight + 'px' : '0px';

    btn.addEventListener('click', () => {
      const open = acc.classList.toggle('acc--open');
      btn.setAttribute('aria-expanded', String(open));
      panel.setAttribute('aria-hidden', String(!open));
      if (open) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        // анимируем из текущей высоты к 0
        panel.style.maxHeight = panel.scrollHeight + 'px';
        requestAnimationFrame(() => { panel.style.maxHeight = '0px'; });
      }
    });

    // Пересчёт высоты, если контент внутри меняется
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        if (acc.classList.contains('acc--open')) {
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
      ro.observe(panel);
    }
  });
});
// ===== 15-минутный обратный отсчёт "Оплата доступна" =====
(function startPaymentCountdown() {
  const el = document.getElementById('countdown');
  if (!el) return;

  const DURATION_MS = 15 * 60 * 1000; // 15 минут
  const deadline = Date.now() + DURATION_MS;

  // (необязательно) если есть кнопка "ОПЛАТИТЬ" — будем её выключать по окончанию
  const payBtn = document.querySelector('.btn.btn--primary');

  function pad(n) { return String(n).padStart(2, '0'); }

  function tick() {
    const now = Date.now();
    let ms = deadline - now;

    if (ms <= 0) {
      el.textContent = '00:00';
      if (payBtn) {
        payBtn.disabled = true;
        payBtn.textContent = 'Время оплаты истекло';
      }
      clearInterval(timer);
      return;
    }

    const totalSec = Math.floor(ms / 1000);
    const mm = Math.floor(totalSec / 60);
    const ss = totalSec % 60;
    el.textContent = `${pad(mm)}:${pad(ss)}`;
  }

  // первый вызов сразу, дальше — раз в секунду
  tick();
  const timer = setInterval(tick, 1000);
})();
// пометка, что app.js загрузился
console.log('app.js loaded');
window.APP_JS_LOADED = true;

window.addEventListener('DOMContentLoaded', () => {
  const payBtn = document.getElementById('payBtn');
  const errBox = document.getElementById('payError');

  if (!payBtn || !errBox) {
    console.warn('payBtn или payError не найдены в DOM');
    return;
  }

  // на всякий случай включим курсор-указатель
  payBtn.style.cursor = 'pointer';

  payBtn.addEventListener('click', () => {
    errBox.hidden = false; // просто показываем сообщение
  });
});
// ====== Автоформат номера карты: 16 цифр, формат 4-4-4-4 ======
(() => {
  const el = document.getElementById('cardNumber');
  if (!el) return;

  // атрибуты для удобства
  el.setAttribute('inputmode','numeric');
  el.setAttribute('autocomplete','cc-number');
  el.setAttribute('maxlength','19'); // 16 цифр + 3 пробела

  const format = (v) =>
    v.replace(/\D/g, '')               // только цифры
     .slice(0, 16)                     // максимум 16 цифр
     .replace(/(\d{4})(?=\d)/g, '$1 ') // пробел после каждых 4 цифр
     .trim();

  const setCaretByDigits = (formatted, digitsBefore) => {
    let pos = 0, count = 0;
    while (pos < formatted.length && count < digitsBefore) {
      if (/\d/.test(formatted[pos])) count++;
      pos++;
    }
    el.setSelectionRange(pos, pos);
  };

  el.addEventListener('input', () => {
    const raw = el.value;
    const caret = el.selectionStart || 0;
    const digitsBefore = raw.slice(0, caret).replace(/\D/g, '').length;

    const formatted = format(raw);
    el.value = formatted;
    setCaretByDigits(formatted, digitsBefore);
  });

  // backspace перед пробелом
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') {
      const { selectionStart: s, selectionEnd: epos, value } = el;
      if (s === epos && s > 0 && value[s - 1] === ' ') {
        el.setSelectionRange(s - 1, s);
      }
    }
  });
})();
// ====== Автоформат срока действия карты: ММ/ГГ ======
(() => {
  const el = document.getElementById('exp');
  if (!el) return;

  el.setAttribute('inputmode','numeric');
  el.setAttribute('maxlength','5'); // максимум 5 символов: 2 цифры + / + 2 цифры
  el.setAttribute('placeholder','MM/ГГ');

  el.addEventListener('input', () => {
    let v = el.value.replace(/\D/g, ''); // только цифры
    if (v.length > 4) v = v.slice(0,4);

    // вставляем слеш после первых двух цифр
    if (v.length > 2) {
      v = v.slice(0,2) + '/' + v.slice(2);
    }
    el.value = v;
  });
})();
