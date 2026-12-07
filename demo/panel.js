'use strict';
/* DEMO paneli: tez kirish, qo'ng'iroq simulyatsiyasi, ma'lumotlarni tiklash */
(function () {
  window.confirm = () => true; // ko'rish oynasida confirm() bloklangan
  const box = document.createElement('div');
  box.className = 'demo-panel';
  document.body.appendChild(box);
  // telefonda ham kompyuter versiyasini ko'rish: sahifa 1400px kenglikda chiziladi va ekranga sig'diriladi
  const DESK_KEY = 'bcrm_desk';
  const isDesk = () => document.documentElement.classList.contains('desk');
  // haqiqiy ekran kengligini 1400px sahifa ta'sirisiz o'lchash uchun klass bir zumga olib turiladi
  const fit = () => { const el = document.documentElement; const on = el.classList.contains('desk');
    if (on) el.classList.remove('desk'); const w = el.clientWidth || innerWidth; if (on) el.classList.add('desk');
    el.style.setProperty('--dz', Math.min(1, w / 1400).toFixed(4)); };
  function setDesk(on, quiet) {
    document.documentElement.classList.toggle('desk', on); fit(); requestAnimationFrame(fit);
    try { localStorage.setItem(DESK_KEY, on ? '1' : ''); } catch (e) { /* */ }
    if (!quiet) { S.navIdx = undefined; if (S.me) renderShell(); else renderAuth(); window.scrollTo(0, 0); }
    draw();
  }
  window.addEventListener('resize', fit);
  let open = !isMobile();
  async function quick(phone) {
    BCRM_DEMO.login(phone);
    S.me = await api('GET', '/api/me'); S.view = null; S.knownCalls = null; S.live = [];
    afterLogin();
    if (isMobile()) { open = false; draw(); }
  }
  async function ring(existing) {
    try {
      if (!S.me) await quick('+998900000003');
      else if (S.me.user.role !== 'operator') {
        if (S.me.can_switch) await switchTo(3); else await quick('+998900000003');
      }
      if (isMobile()) { open = false; draw(); }
      if (S.view !== 'calls') go('calls');
      const r = BCRM_DEMO.call(existing);
      toast(existing ? 'Jasur aka qo‘ng‘iroq qilyapti… (2–3 soniyada chiqadi)' : `Yangi raqamdan qo‘ng‘iroq: ${r.contact.phone}`);
    } catch (e) { fail(e); }
  }
  function draw() {
    fill(box, open
      ? h('div', { class: 'demo-in' },
        h('div', { class: 'row' }, h('b', null, 'DEMO rejim'), h('div', { class: 'spacer' }), h('button', { class: 'btn ghost sm', onclick: () => { open = false; draw(); } }, '—')),
        h('div', { class: 'small muted' }, 'Server va Twilio yo‘q: hammasi shu brauzerda. Narxlar shartli.'),
        h('div', { class: 'demo-lb' }, 'Tez kirish (parol: demo)'),
        h('div', { class: 'row wrap' },
          h('button', { class: 'btn sm', onclick: () => quick('+998900000001') }, 'Akobir'),
          h('button', { class: 'btn sm', onclick: () => quick('+998900000002') }, 'Asoschi'),
          h('button', { class: 'btn sm', onclick: () => quick('+998900000003') }, 'Operator')),
        (isMobile() || isDesk()) && h('div', { class: 'demo-lb' }, 'Ko‘rinish'),
        (isMobile() || isDesk()) && h('button', { class: 'btn sm block', onclick: () => setDesk(!isDesk()) }, isDesk() ? '📱 Telefon versiyasi' : '🖥 Kompyuter versiyasi'),
        isDesk() && h('div', { class: 'small muted', style: 'margin-top:4px' }, 'Telefonni yotqizsangiz, yirikroq ko‘rinadi.'),
        h('div', { class: 'demo-lb' }, 'Twilio o‘rniga'),
        h('button', { class: 'btn primary sm block', onclick: () => ring(true) }, '📞 Jasur aka qo‘ng‘iroq qiladi'),
        h('button', { class: 'btn dark sm block', style: 'margin-top:6px', onclick: () => ring(false) }, '📞 Yangi mijoz qo‘ng‘iroq qiladi'),
        h('button', { class: 'link small', style: 'margin-top:8px', onclick: async () => { BCRM_DEMO.reset(); S.me = null; stopPolling(); renderAuth('login'); toast('Demo boshidan boshlandi'); } }, '↺ Demo ma’lumotlarni tiklash'))
      : h('button', { class: 'btn dark sm', onclick: () => { open = true; draw(); } }, '🧪 DEMO'));
  }
  draw();
  try { if (localStorage.getItem(DESK_KEY) === '1') { setDesk(true, true); open = false; draw(); } } catch (e) { /* */ }
  window.addEventListener('bcrm-lang', draw);
})();
