'use strict';
/* BovariCRM DEMO: serverni brauzer ichida taqlid qiladi (fetch /api/* ushlanadi). Ma'lumotlar shu brauzerda saqlanadi. */
(function () {
  const KEY = 'bcrm_demo_v1';
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const fmtT = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  const now = () => fmtT(new Date());
  const after = (ms) => fmtT(new Date(Date.now() + ms));
  function monthRange(m) {
    const [y, mo] = m.split('-').map(Number);
    return [fmtT(new Date(Date.UTC(y, mo - 1, 1) - 5 * 3600e3)), fmtT(new Date(Date.UTC(y, mo, 1) - 5 * 3600e3))];
  }
  const curMonth = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7);
  function normPhone(raw) {
    raw = (raw || '').trim(); let d = raw.replace(/\D/g, '');
    if (!d) return ''; if (raw.startsWith('00')) d = d.slice(2); if (d.length === 9) d = '998' + d; return '+' + d;
  }
  function detectLogin(raw) {
    raw = (raw || '').trim();
    if (raw.includes('@')) {
      const e = raw.toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) err(400, 'Email noto‘g‘ri');
      const dom = e.split('@')[1];
      return [e, ['gmail.com', 'googlemail.com'].includes(dom) ? 'gmail' : ['icloud.com', 'me.com', 'mac.com'].includes(dom) ? 'icloud' : 'email'];
    }
    const p = normPhone(raw); if (p.length < 8) err(400, 'Telefon raqam noto‘g‘ri'); return [p, 'phone'];
  }
  function err(status, detail) { throw { status, detail }; }
  const ROLE = { admin: 'Akobir (administrator)', founder: 'Asoschi', operator: 'Operator' };
  const STATUS = { active: 'Buyurtma qildi', not_ordered: 'Buyurtma qilmadi', cancelled: 'Bekor qilindi', delivered: 'Yetkazildi va to‘landi' };
  const SOURCES = { instagram: 'Instagram reklama', facebook: 'Facebook reklama', main: 'Asosiy raqam', other: 'Boshqa' };

  // ---------------------------------------------------------------- demo ma'lumotlar
  const MENU = [['set', 'Hikari set (32 dona)', 289000, 168000], ['set', 'Filadelfiya set (24 dona)', 245000, 142000],
    ['set', 'Oilaviy set (48 dona)', 399000, 236000], ['set', 'Issiq set (24 dona)', 219000, 121000],
    ['roll', 'Filadelfiya klassik', 89000, 52000], ['roll', 'Kaliforniya', 69000, 37000], ['roll', 'Kanada', 85000, 49000],
    ['roll', 'Issiq roll tovuq bilan', 59000, 30000], ['roll', 'Drakon', 95000, 56000], ['other', 'Coca-Cola 1 l', 15000, 9000]];
  const NAMES = ['Jasur', 'Dilnoza', 'Sardor', 'Malika', 'Bekzod', 'Nilufar', 'Aziz', 'Madina', 'Otabek', 'Kamola', 'Javohir', 'Shahzoda', 'Rustam', 'Gulnoza', 'Sherzod'];
  function seed() {
    let s = 7; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const pick = (a) => a[Math.floor(rnd() * a.length)];
    const D = { seq: {}, businesses: [], users: [], numbers: [], products: [], contacts: [], calls: [], orders: [], settings: { webhook_key: 'demo-key' }, session: null };
    const id = (t) => (D.seq[t] = (D.seq[t] || 0) + 1);
    const t0 = Date.now(); const T = (ms) => fmtT(new Date(ms));
    D.businesses.push({ id: id('b'), name: 'Hikari Sushi', fixed_fee: 3000000, percent: 5, operator_phone: '+998901234567', created_at: now() });
    [['admin', null, 'Akobir Iskandarov', '+998900000001'], ['founder', 1, 'Hikari asoschisi', '+998900000002'], ['operator', 1, 'Operator Dilshod', '+998900000003']]
      .forEach(([role, b, n, l]) => D.users.push({ id: id('u'), role, business_id: b, full_name: n, login: l, login_method: 'phone', password: 'demo', active: 1, created_at: now() }));
    D.numbers.push({ id: id('n'), business_id: 1, number: '+12025550101', source: 'instagram', label: 'Instagram reklama' });
    D.numbers.push({ id: id('n'), business_id: 1, number: '+12025550102', source: 'facebook', label: 'Facebook reklama' });
    MENU.forEach(([c, n, p, k], i) => D.products.push({ id: id('p'), business_id: 1, category: c, name: n, price: p, cost: k, active: 1, sort: i }));
    NAMES.forEach((nm, i) => {
      const phone = '+99890' + ri(1000000, 9999999); const src = pick(['instagram', 'instagram', 'facebook']);
      const created = t0 - ri(1, 25) * 864e5 - ri(0, 10) * 36e5;
      const c = { id: id('c'), business_id: 1, phone, name: i % 4 ? nm : '', title: '', instagram: i % 3 === 0 ? `@${nm.toLowerCase()}_${ri(10, 99)}` : '', note: '', source: src, calls_count: 0, created_at: T(created), last_call_at: T(created) };
      D.contacts.push(c);
      for (let k = 0, n = ri(1, 3); k < n; k++) {
        let ct = created + k * 3 * 864e5 + ri(0, 600) * 6e4; if (ct > t0) ct = t0 - ri(30, 600) * 6e4;
        D.calls.push({ id: id('cl'), business_id: 1, contact_id: c.id, from_number: phone, to_number: src === 'instagram' ? '+12025550101' : '+12025550102', source: src, status: pick(['answered', 'answered', 'answered', 'missed']), duration: ri(30, 240), seen: 1, created_at: T(ct) });
        c.calls_count++; c.last_call_at = T(ct);
        const st = pick(['delivered', 'delivered', 'delivered', 'not_ordered', 'cancelled']);
        const items = st === 'not_ordered' ? [] : [...D.products].sort(() => rnd() - 0.5).slice(0, ri(1, 3)).map((p) => ({ product_id: p.id, name: p.name, price: p.price, cost: p.cost, qty: ri(1, 2) }));
        D.orders.push(mkOrder(D, id('o'), c.id, 3, st, items, 'Chilonzor 9-kvartal', T(ct), T(ct + 50 * 6e4)));
      }
    });
    [2, 5].forEach((cid) => { const p = D.products[cid]; const ct = T(t0 - 20 * cid * 6e4);
      D.orders.push(mkOrder(D, id('o'), cid, 3, 'active', [{ product_id: p.id, name: p.name, price: p.price, cost: p.cost, qty: 1 }], 'Yunusobod 4-mavze, 12-uy', ct, null)); });
    Object.assign(D.contacts[0], { name: 'Jasur', title: 'aka', instagram: '@jasur_77' });
    return D;
  }
  function mkOrder(D, id, cid, op, status, items, address, created, closed) {
    return { id, business_id: 1, contact_id: cid, call_id: null, operator_id: op, status, items: items.map((x, i) => ({ id: i + 1, ...x })),
      total: items.reduce((s, x) => s + x.price * x.qty, 0), cost_total: items.reduce((s, x) => s + x.cost * x.qty, 0), address, note: '', created_at: created, updated_at: created, closed_at: closed };
  }

  let D;
  function load() { try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; } if (!D || !D.users) D = seed(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* xotira yopiq */ } }
  load();
  const nid = (t) => (D.seq[t] = (D.seq[t] || 0) + 1);
  const byId = (arr, id) => arr.find((x) => x.id === Number(id));

  // ---------------------------------------------------------------- yordamchilar
  const pub = (u) => ({ id: u.id, account_no: 'BC-' + pad(u.id, 5), role: u.role, role_title: ROLE[u.role], business_id: u.business_id, full_name: u.full_name, login: u.login, login_method: u.login_method, active: !!u.active, created_at: u.created_at });
  function ctx() {
    if (!D.session) err(401, 'Tizimga kiring');
    const real = D.users.find((u) => u.id === D.session.userId && u.active); if (!real) err(401, 'Tizimga kiring');
    const acting = D.session.actingId && real.role === 'admin' ? byId(D.users, D.session.actingId) : null;
    return { real, acting, user: acting || real };
  }
  const need = (c, ...roles) => { if (!roles.includes(c.user.role)) err(403, 'Bu bo‘lim sizning hisobingiz uchun yopiq'); };
  function scope(c, bid) {
    if (c.user.role !== 'admin') return c.user.business_id;
    if (bid) { if (!byId(D.businesses, bid)) err(404, 'Biznes topilmadi'); return Number(bid); }
    if (!D.businesses.length) err(400, 'Avval biznes qo‘shing'); return D.businesses[0].id;
  }
  const own = (c, x, what) => { if (!x || (c.user.role !== 'admin' && x.business_id !== c.user.business_id)) err(404, what + ' topilmadi'); return x; };
  const igClean = (v) => { v = (v || '').trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/\/+$/, '').replace(/^@/, ''); return v ? '@' + v : ''; };
  const orderOut = (c, o) => { const r = JSON.parse(JSON.stringify(o)); r.status_title = STATUS[o.status]; if (c.user.role === 'operator') { delete r.cost_total; r.items.forEach((i) => delete i.cost); } return r; };
  const qMatch = (q, ct, o) => {
    q = (q || '').trim(); if (!q) return true; const ql = q.toLowerCase(); const dg = q.replace(/\D/g, '');
    return (ct.name || '').toLowerCase().includes(ql) || (ct.instagram || '').toLowerCase().includes(ql.replace(/^@/, '')) ||
      (dg && ct.phone.replace('+', '').includes(dg)) || (o && dg && String(o.id) === dg);
  };
  function setItems(o, bid, items) {
    o.items = (items || []).map((it, i) => { const p = D.products.find((x) => x.id === it.product_id && x.business_id === bid); if (!p) err(400, 'Menyuda bunday mahsulot yo‘q');
      return { id: i + 1, product_id: p.id, name: p.name, price: p.price, cost: p.cost, qty: Math.max(1, Math.min(999, it.qty | 0)) }; });
    o.total = o.items.reduce((s, x) => s + x.price * x.qty, 0); o.cost_total = o.items.reduce((s, x) => s + x.cost * x.qty, 0);
  }
  function registerCall(from, to) {
    const num = D.numbers.find((n) => n.number === normPhone(to)); if (!num) return null;
    const phone = normPhone(from); const t = now();
    let c = D.contacts.find((x) => x.business_id === num.business_id && x.phone === phone);
    if (!c) { c = { id: nid('c'), business_id: num.business_id, phone, name: '', title: '', instagram: '', note: '', source: num.source, calls_count: 0, created_at: t, last_call_at: t }; D.contacts.push(c); }
    c.calls_count++; c.last_call_at = t;
    const call = { id: nid('cl'), business_id: num.business_id, contact_id: c.id, from_number: phone, to_number: num.number, source: num.source, status: 'ringing', duration: 0, seen: 0, created_at: t };
    D.calls.push(call); save();
    setTimeout(() => { if (call.status === 'ringing') { call.status = 'answered'; call.duration = 95; save(); } }, 25000);
    return { call, contact: c };
  }

  // ---------------------------------------------------------------- marshrutlar
  const R = [];
  const on = (m, re, fn) => R.push([m, new RegExp('^' + re + '$'), fn]);

  on('GET', '/api/auth/status', () => ({ has_admin: D.users.some((u) => u.role === 'admin'), can_register: true }));
  // Demo: ro'yxatdan o'tish Akobir hisobini sizning login va parolingiz bilan qayta yozadi (demo ma'lumotlar qoladi)
  on('POST', '/api/auth/register', (b) => {
    const [l, m] = detectLogin(b.login);
    if (b.method === 'phone' && m !== 'phone') err(400, 'Telefon raqam kiriting');
    if (b.method === 'gmail' && m !== 'gmail') err(400, 'Gmail manzil kiriting (…@gmail.com)');
    if (b.method === 'icloud' && m !== 'icloud') err(400, 'iCloud manzil kiriting (…@icloud.com)');
    if (!b.password) err(400, 'Parolni kiriting');
    const admin = D.users.find((u) => u.role === 'admin');
    if (D.users.some((u) => u.login === l && u !== admin)) err(400, 'Bu login band');
    Object.assign(admin, { login: l, login_method: m, password: b.password, full_name: (b.full_name || '').trim() || 'Akobir', active: 1 });
    D.session = { userId: admin.id, actingId: null }; save(); return { ok: true };
  });
  on('POST', '/api/auth/login', (b) => {
    let l; try { [l] = detectLogin(b.login); } catch (e) { err(401, 'Login yoki parol noto‘g‘ri'); }
    const u = D.users.find((x) => x.login === l); if (!u || u.password !== b.password) err(401, 'Login yoki parol noto‘g‘ri');
    if (!u.active) err(403, 'Hisob o‘chirilgan. Akobirga murojaat qiling.');
    D.session = { userId: u.id, actingId: null }; save(); return { ok: true };
  });
  on('POST', '/api/auth/logout', () => { D.session = null; save(); return { ok: true }; });
  on('POST', '/api/auth/reset/request', (b) => { const [l, m] = detectLogin(b.login);
    return { ok: true, message: `DEMO: haqiqiy CRM’da kod ${m === 'phone' ? 'SMS orqali telefoningizga' : 'emailingizga'} keladi (${l}). Demo’da kod: 123456` }; });
  on('POST', '/api/auth/reset/confirm', (b) => { const [l] = detectLogin(b.login); const u = D.users.find((x) => x.login === l && x.active);
    if (!u || String(b.code).trim() !== '123456') err(400, 'Kod noto‘g‘ri'); if (!b.password) err(400, 'Parolni kiriting');
    u.password = b.password; D.session = { userId: u.id, actingId: null }; save(); return { ok: true }; });

  on('GET', '/api/me', () => { const c = ctx(); const u = c.user; const b = u.business_id ? byId(D.businesses, u.business_id) : null;
    const out = { user: pub(u), real_user: pub(c.real), impersonating: !!c.acting, can_switch: c.real.role === 'admin', business: b ? { id: b.id, name: b.name } : null, businesses: [], accounts: [] };
    if (c.real.role === 'admin') out.accounts = D.users.filter((x) => x.active).map((x) => ({ ...pub(x), business_name: x.business_id ? byId(D.businesses, x.business_id).name : null }))
      .sort((a, b2) => (b2.role === 'admin') - (a.role === 'admin') || String(a.business_name).localeCompare(String(b2.business_name)) || a.role.localeCompare(b2.role));
    if (u.role === 'admin') out.businesses = D.businesses.map((x) => ({ id: x.id, name: x.name }));
    return out; });
  on('POST', '/api/switch', (b) => { const c = ctx(); if (c.real.role !== 'admin') err(403, 'Hisob almashtirish faqat Akobir uchun');
    const t = D.users.find((x) => x.id === b.user_id && x.active); if (!t) err(404, 'Hisob topilmadi');
    D.session.actingId = t.id === c.real.id ? null : t.id; save(); return { ok: true }; });
  on('POST', '/api/switch/back', () => { ctx(); D.session.actingId = null; save(); return { ok: true }; });
  on('PATCH', '/api/profile', (b) => { const c = ctx(); const u = c.user;
    if (b.full_name != null) u.full_name = b.full_name.trim();
    if (b.password) { if (!c.acting && b.current_password !== u.password) err(400, 'Joriy parol noto‘g‘ri'); u.password = b.password; }
    save(); return { ok: true }; });

  on('GET', '/api/businesses', () => { need(ctx(), 'admin'); return D.businesses.map((b) => ({ ...b, numbers: D.numbers.filter((n) => n.business_id === b.id), users: D.users.filter((u) => u.business_id === b.id).length })); });
  on('POST', '/api/businesses', (b) => { need(ctx(), 'admin'); if (!(b.name || '').trim()) err(400, 'Biznes nomini kiriting');
    const x = { id: nid('b'), name: b.name.trim(), fixed_fee: b.fixed_fee ?? 3000000, percent: b.percent ?? 5, operator_phone: normPhone(b.operator_phone || ''), created_at: now() };
    D.businesses.push(x); save(); return { id: x.id }; });
  on('PATCH', '/api/businesses/(\\d+)', (b, m) => { need(ctx(), 'admin'); const x = byId(D.businesses, m[1]); if (!x) err(404, 'Biznes topilmadi');
    if (b.name != null) { if (!b.name.trim()) err(400, 'Biznes nomi bo‘sh bo‘lmasin'); x.name = b.name.trim(); }
    if (b.fixed_fee != null) x.fixed_fee = Number(b.fixed_fee); if (b.percent != null) x.percent = Number(b.percent);
    if (b.operator_phone != null) x.operator_phone = normPhone(b.operator_phone); save(); return { ok: true }; });
  on('GET', '/api/users', () => { need(ctx(), 'admin'); return D.users.map((u) => ({ ...pub(u), business_name: u.business_id ? byId(D.businesses, u.business_id).name : null })); });
  on('POST', '/api/users', (b) => { need(ctx(), 'admin'); if (!b.login || !b.password || !b.role) err(400, 'Login, parol va rolni kiriting');
    const [l, m] = detectLogin(b.login); if (!byId(D.businesses, b.business_id)) err(400, 'Biznesni tanlang'); if (D.users.some((u) => u.login === l)) err(400, 'Bu login band');
    const u = { id: nid('u'), role: b.role, business_id: b.business_id, full_name: (b.full_name || '').trim(), login: l, login_method: m, password: b.password, active: 1, created_at: now() };
    D.users.push(u); save(); return { id: u.id }; });
  on('PATCH', '/api/users/(\\d+)', (b, m) => { need(ctx(), 'admin'); const u = byId(D.users, m[1]); if (!u) err(404, 'Hisob topilmadi');
    if (u.role === 'admin' && b.active === false) err(400, 'Akobir hisobini o‘chirib bo‘lmaydi');
    if (b.full_name != null) u.full_name = b.full_name.trim();
    if (u.role !== 'admin') { if (b.role) u.role = b.role; if (b.business_id) u.business_id = b.business_id; }
    if (b.login) { const [l, mt] = detectLogin(b.login); if (D.users.some((x) => x.login === l && x.id !== u.id)) err(400, 'Bu login band'); u.login = l; u.login_method = mt; }
    if (b.password) u.password = b.password; if (b.active != null) u.active = b.active ? 1 : 0; save(); return { ok: true }; });

  on('GET', '/api/products', (b, m, q) => { const c = ctx(); const bid = scope(c, q.get('business_id'));
    let list = D.products.filter((p) => p.business_id === bid).sort((a, b2) => a.category.localeCompare(b2.category) || a.sort - b2.sort || a.name.localeCompare(b2.name));
    if (c.user.role === 'operator') list = list.filter((p) => p.active).map(({ cost, ...r }) => r); return list; });
  on('POST', '/api/products', (b, m, q) => { const c = ctx(); need(c, 'admin', 'founder'); const bid = scope(c, q.get('business_id'));
    if (!(b.name || '').trim()) err(400, 'Mahsulot nomini kiriting');
    const p = { id: nid('p'), business_id: bid, category: b.category || 'set', name: b.name.trim(), price: b.price || 0, cost: b.cost || 0, active: 1, sort: 0 };
    D.products.push(p); save(); return { id: p.id }; });
  on('PATCH', '/api/products/(\\d+)', (b, m) => { const c = ctx(); need(c, 'admin', 'founder'); const p = own(c, byId(D.products, m[1]), 'Mahsulot');
    for (const k of ['category', 'name', 'price', 'cost', 'sort']) if (b[k] != null) p[k] = b[k]; if (b.active != null) p.active = b.active ? 1 : 0; save(); return { ok: true }; });
  on('DELETE', '/api/products/(\\d+)', (b, m) => { const c = ctx(); need(c, 'admin', 'founder'); const p = own(c, byId(D.products, m[1]), 'Mahsulot');
    D.products = D.products.filter((x) => x !== p); save(); return { ok: true }; });

  const contactOut = (x) => ({ ...x, orders_count: D.orders.filter((o) => o.contact_id === x.id && ['active', 'delivered'].includes(o.status)).length,
    spent: D.orders.filter((o) => o.contact_id === x.id && o.status === 'delivered').reduce((s, o) => s + o.total, 0) });
  const contactDetail = (c, x) => ({ ...x, calls: D.calls.filter((cl) => cl.contact_id === x.id).sort((a, b) => b.id - a.id).slice(0, 50),
    orders: D.orders.filter((o) => o.contact_id === x.id).sort((a, b) => b.id - a.id).slice(0, 50).map((o) => orderOut(c, o)) });
  on('GET', '/api/contacts', (b, m, q) => { const c = ctx(); need(c, 'admin', 'founder', 'operator'); const bid = scope(c, q.get('business_id'));
    return D.contacts.filter((x) => x.business_id === bid && qMatch(q.get('q'), x)).sort((a, b2) => (b2.last_call_at || b2.created_at).localeCompare(a.last_call_at || a.created_at)).map(contactOut); });
  on('POST', '/api/contacts', (b, m, q) => { const c = ctx(); const bid = scope(c, q.get('business_id')); const phone = normPhone(b.phone);
    if (phone.length < 8) err(400, 'Telefon raqamni kiriting');
    let x = D.contacts.find((y) => y.business_id === bid && y.phone === phone);
    if (!x) { x = { id: nid('c'), business_id: bid, phone, name: '', title: '', instagram: '', note: '', source: 'manual', calls_count: 0, created_at: now(), last_call_at: null }; D.contacts.push(x); }
    if (b.name != null) x.name = b.name.trim(); if (b.instagram != null) x.instagram = igClean(b.instagram); save(); return contactDetail(c, x); });
  on('GET', '/api/contacts/(\\d+)', (b, m) => { const c = ctx(); return contactDetail(c, own(c, byId(D.contacts, m[1]), 'Mijoz')); });
  on('PATCH', '/api/contacts/(\\d+)', (b, m) => { const c = ctx(); const x = own(c, byId(D.contacts, m[1]), 'Mijoz');
    if (b.name != null) x.name = b.name.trim(); if (b.title != null) x.title = b.title; if (b.note != null) x.note = b.note.trim();
    if (b.instagram != null) x.instagram = igClean(b.instagram);
    if (b.phone != null) { const p = normPhone(b.phone); if (p.length < 8) err(400, 'Telefon raqam noto‘g‘ri');
      if (D.contacts.some((y) => y.business_id === x.business_id && y.phone === p && y.id !== x.id)) err(400, 'Bu raqam bilan kontakt allaqachon bor'); x.phone = p; }
    save(); return contactDetail(c, x); });

  on('GET', '/api/calls', (b, m, q) => { const c = ctx(); const bid = scope(c, q.get('business_id')); const live = q.get('live') === 'true'; const since = after(-12 * 36e5);
    return D.calls.filter((cl) => cl.business_id === bid && (!live || (!cl.seen && cl.created_at > since))).sort((a, b2) => b2.id - a.id).slice(0, 50)
      .map((cl) => { const ct = byId(D.contacts, cl.contact_id); return { ...cl, contact_name: ct.name, contact_title: ct.title, instagram: ct.instagram, calls_count: ct.calls_count }; }); });
  on('POST', '/api/calls/(\\d+)/seen', (b, m) => { const c = ctx(); own(c, byId(D.calls, m[1]), 'Qo‘ng‘iroq').seen = 1; save(); return { ok: true }; });

  on('GET', '/api/orders', (b, m, q) => { const c = ctx(); const bid = scope(c, q.get('business_id')); const sc = q.get('scope') || 'active'; const st = q.get('status'); const mo = q.get('month');
    const [s, e] = mo ? monthRange(mo) : ['', '￿'];
    let list = D.orders.filter((o) => o.business_id === bid && (sc === 'all' || (sc === 'active' ? o.status === 'active' : o.status !== 'active')) && (!st || o.status === st)
      && (o.closed_at || o.created_at) >= s && (o.closed_at || o.created_at) < e && qMatch(q.get('q'), byId(D.contacts, o.contact_id), o));
    list.sort(sc === 'active' ? (a, b2) => a.id - b2.id : (a, b2) => (b2.closed_at || b2.created_at).localeCompare(a.closed_at || a.created_at));
    return list.map((o) => { const ct = byId(D.contacts, o.contact_id); const op = byId(D.users, o.operator_id);
      return { ...orderOut(c, o), contact_name: ct.name, phone: ct.phone, instagram: ct.instagram, operator_name: op ? op.full_name : null }; }); });
  on('POST', '/api/orders', (b, m, q) => { const c = ctx(); const bid = scope(c, q.get('business_id'));
    let ct; if (b.contact_id) ct = own(c, byId(D.contacts, b.contact_id), 'Mijoz'); else err(400, 'Mijozni tanlang');
    const status = b.status || 'active'; if (['active', 'delivered'].includes(status) && !(b.items || []).length) err(400, 'Savat bo‘sh — mahsulot tanlang');
    const t = now(); const o = { id: nid('o'), business_id: bid, contact_id: ct.id, call_id: b.call_id || null, operator_id: c.user.id, status, items: [], total: 0, cost_total: 0,
      address: (b.address || '').trim(), note: (b.note || '').trim(), created_at: t, updated_at: t, closed_at: status === 'active' ? null : t };
    setItems(o, bid, b.items); D.orders.push(o); if (b.call_id) { const cl = byId(D.calls, b.call_id); if (cl) cl.seen = 1; } save(); return orderOut(c, o); });
  on('PATCH', '/api/orders/(\\d+)', (b, m) => { const c = ctx(); const o = own(c, byId(D.orders, m[1]), 'Buyurtma');
    if (b.items) { if (o.status === 'delivered' && c.user.role === 'operator') err(400, 'Yetkazilgan buyurtma tarkibini faqat asoschi yoki Akobir o‘zgartiradi'); setItems(o, o.business_id, b.items); }
    if (b.address != null) o.address = b.address.trim(); if (b.note != null) o.note = b.note.trim();
    if (b.status && b.status !== o.status) { if (['active', 'delivered'].includes(b.status) && !o.items.length) err(400, 'Savat bo‘sh — mahsulot tanlang');
      o.status = b.status; o.closed_at = b.status === 'active' ? null : now(); }
    o.updated_at = now(); save(); return orderOut(c, o); });

  on('GET', '/api/report', (b, m, q) => { const c = ctx(); need(c, 'admin', 'founder'); const bid = scope(c, q.get('business_id')); const month = q.get('month') || curMonth();
    const [s, e] = monthRange(month); const biz = byId(D.businesses, bid); const inM = (t) => t && t >= s && t < e;
    const del = D.orders.filter((o) => o.business_id === bid && o.status === 'delivered' && inM(o.closed_at));
    const revenue = del.reduce((x, o) => x + o.total, 0); const cost = del.reduce((x, o) => x + o.cost_total, 0); const margin = revenue - cost;
    const by = { active: 0, not_ordered: 0, cancelled: 0, delivered: 0 }; D.orders.filter((o) => o.business_id === bid && inM(o.closed_at || o.created_at)).forEach((o) => by[o.status]++);
    const calls = D.calls.filter((cl) => cl.business_id === bid && inM(cl.created_at));
    const src = {}; calls.forEach((cl) => { const k = cl.source; src[k] = src[k] || { source: k, title: SOURCES[k] || k, calls: 0, set: new Set() }; src[k].calls++; src[k].set.add(cl.contact_id); });
    const top = {}; del.forEach((o) => o.items.forEach((i) => { const t = top[i.name] = top[i.name] || { name: i.name, qty: 0, revenue: 0, margin: 0 }; t.qty += i.qty; t.revenue += i.qty * i.price; t.margin += i.qty * (i.price - i.cost); }));
    const fee = Math.round(Math.max(margin, 0) * biz.percent / 100); const decided = Object.values(by).reduce((x, y) => x + y, 0);
    return { business: { id: biz.id, name: biz.name }, month, revenue, cost, margin, margin_pct: revenue ? Math.round(margin / revenue * 1000) / 10 : 0, percent: biz.percent,
      percent_fee: fee, fixed_fee: biz.fixed_fee, total_fee: biz.fixed_fee + fee, delivered_count: del.length, avg_check: del.length ? Math.round(revenue / del.length) : 0,
      by_status: by, calls: calls.length, unique_callers: new Set(calls.map((x) => x.contact_id)).size, missed_calls: calls.filter((x) => x.status === 'missed').length,
      new_contacts: D.contacts.filter((x) => x.business_id === bid && inM(x.created_at)).length, conversion: decided ? Math.round(del.length / decided * 1000) / 10 : 0,
      sources: Object.values(src).map(({ set, ...r }) => ({ ...r, callers: set.size })), top_products: Object.values(top).sort((a, b2) => b2.revenue - a.revenue).slice(0, 10) }; });

  const SECRET = ['twilio_token', 'smtp_password'];
  on('GET', '/api/integrations', () => { need(ctx(), 'admin'); const o = {};
    ['twilio_sid', 'twilio_token', 'twilio_sms_from', 'twilio_callerid_mode', 'public_url', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_password', 'smtp_from'].forEach((k) => {
      const v = D.settings[k] || ''; o[k] = SECRET.includes(k) && v ? '••••' + v.slice(-4) : v; });
    o.twilio_callerid_mode = o.twilio_callerid_mode || 'caller'; const base = (D.settings.public_url || 'https://sizning-crm.onrender.com').replace(/\/$/, '');
    o.voice_webhook = base + '/twilio/voice'; o.pbx_webhook = base + '/hooks/call?key=demo-key';
    o.numbers = D.numbers.map((n) => ({ ...n, business_name: byId(D.businesses, n.business_id).name })); o.businesses = D.businesses.map(({ id, name, operator_phone }) => ({ id, name, operator_phone }));
    o.sources = SOURCES; return o; });
  on('PUT', '/api/integrations', (b) => { need(ctx(), 'admin'); for (const [k, v] of Object.entries(b)) { if (v == null) continue; if (SECRET.includes(k) && String(v).startsWith('••••')) continue; D.settings[k] = String(v).trim(); } save(); return { ok: true }; });
  on('POST', '/api/integrations/test', () => { need(ctx(), 'admin'); err(400, 'Demo rejimda SMS/email yuborilmaydi — bu haqiqiy serverda ishlaydi.'); });
  on('POST', '/api/numbers', (b) => { need(ctx(), 'admin'); const n = normPhone(b.number); if (n.length < 8) err(400, 'Raqam noto‘g‘ri'); if (D.numbers.some((x) => x.number === n)) err(400, 'Bu raqam allaqachon ulangan');
    D.numbers.push({ id: nid('n'), business_id: b.business_id, number: n, source: b.source || 'other', label: (b.label || '').trim() }); save(); return { ok: true }; });
  on('DELETE', '/api/numbers/(\\d+)', (b, m) => { need(ctx(), 'admin'); D.numbers = D.numbers.filter((x) => x.id !== Number(m[1])); save(); return { ok: true }; });

  // ---------------------------------------------------------------- fetch'ni ushlash
  const realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = async function (url, opt) {
    opt = opt || {}; const u = new URL(url, location.href);
    if (!u.pathname.startsWith('/api/')) return realFetch(url, opt);
    await new Promise((r) => setTimeout(r, 60));
    const method = (opt.method || 'GET').toUpperCase(); let body = {};
    try { body = opt.body ? JSON.parse(opt.body) : {}; } catch (e) { body = {}; }
    for (const [m, re, fn] of R) {
      const mt = re.exec(u.pathname);
      if (m === method && mt) {
        try { return new Response(JSON.stringify(fn(body, mt, u.searchParams)), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
        catch (e) { if (e && e.status) return new Response(JSON.stringify({ detail: e.detail }), { status: e.status, headers: { 'Content-Type': 'application/json' } }); console.error(e); return new Response(JSON.stringify({ detail: 'Demo xatosi: ' + e.message }), { status: 500 }); }
      }
    }
    return new Response(JSON.stringify({ detail: 'Topilmadi' }), { status: 404 });
  };

  window.BCRM_DEMO = {
    call(existing) {
      const from = existing ? D.contacts[0].phone : '+9989' + (Math.floor(Math.random() * 9e7) + 1e7);
      const to = Math.random() < 0.6 ? '+12025550101' : '+12025550102';
      return registerCall(from, to);
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { /* */ } D = seed(); save(); },
    login(phone) {
      const role = { '+998900000001': 'admin', '+998900000002': 'founder', '+998900000003': 'operator' }[phone];
      const u = D.users.find((x) => x.login === phone) || D.users.find((x) => x.role === role);
      D.session = { userId: u.id, actingId: null }; save();
    },
  };
})();
