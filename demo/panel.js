'use strict';
/* DEMO paneli: tez kirish, qo'ng'iroq simulyatsiyasi, ma'lumotlarni tiklash */
(function () {
  window.confirm = () => true; // ko'rish oynasida confirm() bloklangan
  const box = document.createElement('div');
  box.className = 'demo-panel';
  document.body.appendChild(box);
  let open = !window.matchMedia('(max-width: 860px)').matches;
  async function quick(phone) {
    BCRM_DEMO.login(phone);
    S.me = await api('GET', '/api/me'); S.view = null; S.knownCalls = null; S.live = [];
    afterLogin();
    if (window.matchMedia('(max-width: 860px)').matches) { open = false; draw(); }
  }
  async function ring(existing) {
    try {
      if (!S.me) await quick('+998900000003');
      else if (S.me.user.role !== 'operator') {
        if (S.me.can_switch) await switchTo(3); else await quick('+998900000003');
      }
      if (window.matchMedia('(max-width: 860px)').matches) { open = false; draw(); }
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
        h('div', { class: 'demo-lb' }, 'Twilio o‘rniga'),
        h('button', { class: 'btn primary sm block', onclick: () => ring(true) }, '📞 Jasur aka qo‘ng‘iroq qiladi'),
        h('button', { class: 'btn dark sm block', style: 'margin-top:6px', onclick: () => ring(false) }, '📞 Yangi mijoz qo‘ng‘iroq qiladi'),
        h('button', { class: 'link small', style: 'margin-top:8px', onclick: async () => { BCRM_DEMO.reset(); S.me = null; stopPolling(); renderAuth('login'); toast('Demo boshidan boshlandi'); } }, '↺ Demo ma’lumotlarni tiklash'))
      : h('button', { class: 'btn dark sm', onclick: () => { open = true; draw(); } }, '🧪 DEMO'));
  }
  draw();
  window.addEventListener('bcrm-lang', draw);
})();
