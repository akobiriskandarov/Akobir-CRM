const $ = i => document.getElementById(i);
const HOST = 'generativelanguage.googleapis.com';
const kut = ms => new Promise(r => setTimeout(r, ms));

// Ilova boshqa dastur ichidagi oynada ochilganmi: u yerda mikrofon va Google aloqasi ko'pincha yopiq.
const CHEKLI = (() => { try { return self !== top || !localStorage; } catch { return true; } })() || !navigator.mediaDevices;

/* ---------- xotira ---------- */
const X = Object.assign({ key: '', ovoz: 'Charon', navbat: false, ext: '', natija: {}, xato: [], oxirgi: '', sarf: {}, suhbat: [], uslub: 0 }, (() => { try { return JSON.parse(localStorage.ovozli || '{}'); } catch { return {}; } })());
const saqla = () => { try { localStorage.ovozli = JSON.stringify(X); } catch {} };
const bugun = () => new Date().toLocaleDateString('sv');

/* ---------- avatar ---------- */
let kayf = 'oddiy', kayfVaqt = 0, sath = 0, mikSath = 0;
const H = { v: 'kut' };
const holat = (h, matn) => { H.v = h; document.body.dataset.h = h; $('holat').textContent = matn ?? { kut: '', ulan: 'Ulanmoqda...', tingla: 'Tinglayapman, gapiring', oyla: "O'ylayapman...", gapir: '', tanaffus: 'Pauza' }[h]; };
const Q = { w: 118, h: 96, n: 3.6, y: 0, qosh: 0, qoshY: 0, kul: .5, ogiz: 0, kx: 0, ky: 0, q1x: -150, q1y: 60, q2x: 150, q2y: 60, bor: 0, egil: 0, yuz: 1 };
const sekin = matchMedia('(prefers-reduced-motion:reduce)').matches;
let pirp = 2, tv = 0;
function nishon(t) {
  const h = H.v, z = { w: 118, h: 96, n: 3.6, y: 0, qosh: 0, qoshY: 0, kul: .5, ogiz: 0, kx: 0, ky: 0, q1x: -150, q1y: 62, q2x: 150, q2y: 62, bor: 0, egil: 0, yuz: 1 };
  if (h === 'tingla') { z.w = 104; z.h = 112; z.n = 2.7; z.qoshY = -8; z.kul = .35; z.egil = -5; z.q1x = -128; z.q1y = -26; z.kx = -2; }
  if (h === 'oyla') { z.w = 110; z.h = 104; z.n = 2.2; z.qosh = 8; z.kul = 0; z.kx = 9; z.ky = -9; z.q2x = 62; z.q2y = 96; }
  if (h === 'ulan') { z.n = 2.2; z.kul = .1; }
  if (h === 'tanaffus') { z.h = 84; z.y = 14; z.kul = .1; z.yuz = .12; }
  if (h === 'gapir') { z.w = 122 + sath * 8; z.h = 98 + sath * 10; z.ogiz = Math.min(1, sath * 1.5); z.bor = 1; z.q2x = 152 + Math.sin(t * 2.1) * 9; z.q2y = 14 - Math.abs(Math.sin(t * 1.7)) * 26; z.q1x = -146; z.q1y = 50 - Math.max(0, Math.sin(t * 1.3)) * 34; z.egil = Math.sin(t * 1.1) * 2.5; z.qoshY = -sath * 9; }
  if (h !== 'tanaffus' && t < kayfVaqt) {
    if (kayf === 'xursand') { z.kul = 1; z.qoshY -= 9; z.y = -Math.abs(Math.sin(t * 6)) * 16; z.q1y = -48; }
    if (kayf === 'jiddiy') { z.kul = -.45; z.qosh = -13; z.qoshY = 7; z.n = 6; z.w -= 4; }
    if (kayf === 'hayron') { z.kul = .1; z.qoshY = -20; z.ogiz = Math.max(z.ogiz, .5); z.h += 12; z.n = 2.3; }
  }
  return z;
}
// Superellips ko'rinishidagi gap pufagi, dumi bilan.
function pufak(w, h, n, k = 0) {
  const p = []; w += k; h += k;
  for (let i = 0; i <= 72; i++) {
    const a = Math.PI * (.6 + i / 72 * 1.94), c = Math.cos(a), s = Math.sin(a);
    p.push([Math.sign(c) * Math.abs(c) ** (2 / n) * w, Math.sign(s) * Math.abs(s) ** (2 / n) * h]);
  }
  return `M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}L${-w * .5 - k * .4} ${h + 40 + k}Z`;
}
const at = (i, o) => { for (const k in o) $(i).setAttribute(k, o[k]); };
function chiz(ms) {
  const t = ms / 1000, dt = Math.min(.05, t - tv); tv = t; oqi();
  const z = nishon(t);
  for (const k in z) Q[k] += (z[k] - Q[k]) * Math.min(1, dt * (k === 'ogiz' ? 26 : 9));
  if (t > pirp + .14) pirp = t + 2 + Math.random() * 3.5;
  const yum = t > pirp ? .1 : 1, naf = sekin ? 0 : Math.sin(t * 2) * 2.5;
  at('tana', { transform: `translate(220 ${200 + Q.y + naf}) rotate(${Q.egil})` });
  at('soya', { rx: 104 + Q.y * .9 });
  at('korpus', { d: pufak(Q.w, Q.h, Q.n) });
  at('aura', { d: pufak(Q.w, Q.h, Q.n, 14 + (H.v === 'tingla' ? Math.min(1, mikSath * 6) * 44 : sath * 20)) });
  const e = 42, kh = Math.max(.08, yum * (Q.yuz < .5 ? .12 : 1));
  at('kz1', { transform: `translate(${-e + Q.kx} ${-16 + Q.ky}) scale(1 ${kh})` });
  at('kz2', { transform: `translate(${e + Q.kx} ${-16 + Q.ky}) scale(1 ${kh})` });
  const qy = -54 + Q.qoshY;
  at('qosh1', { d: `M${-e - 17} ${qy + Q.qosh * .5}L${-e + 17} ${qy - Q.qosh * .8}` });
  at('qosh2', { d: `M${e - 17} ${qy - Q.qosh * (H.v === 'oyla' ? -1.6 : .8)}L${e + 17} ${qy + Q.qosh * .5}` });
  const oy = 36, ow = 26 - Q.ogiz * 4, k = Q.kul * 15, o = Q.ogiz * 36;
  at('ogiz', { d: `M${-ow} ${oy}Q0 ${oy + k * (1 - Q.ogiz)} ${ow} ${oy}Q${ow * .8} ${oy + k + o} 0 ${oy + k + o}Q${-ow * .8} ${oy + k + o} ${-ow} ${oy}Z`, 'fill-opacity': Q.ogiz > .06 ? 1 : 0 });
  at('til', { d: Q.ogiz > .25 ? `M-13 ${oy + k + o - 2}Q0 ${oy + k + o - 13} 13 ${oy + k + o - 2}Q0 ${oy + k + o + 5} -13 ${oy + k + o - 2}Z` : '' });
  at('yuz1', { cx: -78, cy: 18 }); at('yuz2', { cx: 78, cy: 18 });
  at('qol1', { transform: `translate(${Q.q1x} ${Q.q1y})` });
  at('qol2', { transform: `translate(${Q.q2x} ${Q.q2y})` });
  at('bor', { opacity: Q.bor.toFixed(2), transform: `rotate(${Math.sin(t * 2.1) * 9})` });
  const ny = -Q.h - 34; at('nuqta', { transform: `translate(20 ${ny})`, opacity: H.v === 'oyla' || H.v === 'ulan' ? 1 : 0 });
  [...$('nuqta').children].forEach((c, i) => c.setAttribute('cy', sekin ? 0 : Math.sin(t * 5 - i * .8) * 7));
  requestAnimationFrame(chiz);
}

/* ---------- ovoz: chiqish ---------- */
let AC, chiqish, analiz, buf, navbatVaqt = 0, manbalar = new Set(), matnlar = [], gapirgan = 0;
function ovozOch() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    chiqish = AC.createGain(); analiz = AC.createAnalyser(); analiz.fftSize = 512; buf = new Float32Array(512);
    chiqish.connect(analiz); analiz.connect(AC.destination);
  }
  return AC.state === 'running' ? Promise.resolve() : Promise.race([AC.resume(), kut(1500)]);
}
function qongiroq() { // qisqa belgi: ovoz chiqayotganini darrov bildiradi
  [523, 784].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .13; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .4); });
}
function ijro(b64) {
  const s = atob(b64), n = s.length >> 1; if (!n) return;
  const b = AC.createBuffer(1, n, 24000), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) { let v = s.charCodeAt(2 * i) | s.charCodeAt(2 * i + 1) << 8; if (v > 32767) v -= 65536; d[i] = v / 32768; }
  const m = AC.createBufferSource(); m.buffer = b; m.connect(chiqish);
  if (navbatVaqt < AC.currentTime + .02) navbatVaqt = AC.currentTime + .1;
  m.start(navbatVaqt); navbatVaqt += b.duration; gapirgan += b.duration;
  manbalar.add(m); m.onended = () => manbalar.delete(m);
}
function jim() { manbalar.forEach(m => { m.onended = null; try { m.stop(); } catch {} }); manbalar.clear(); navbatVaqt = 0; matnlar = []; }
const gapiryapti = () => manbalar.size > 0;

/* ---------- ovoz: mikrofon ---------- */
const ISHCHI = `registerProcessor('mik',class extends AudioWorkletProcessor{constructor(){super();this.b=new Int16Array(640);this.i=0;this.f=0;this.s=0;this.c=0;this.e=0}
process(a){const x=a[0]&&a[0][0];if(!x)return true;const q=16000/sampleRate;for(const v of x){this.s+=v;this.c++;this.f+=q;if(this.f>=1){this.f-=1;const y=Math.max(-1,Math.min(1,this.s/this.c));this.s=0;this.c=0;this.e+=y*y;this.b[this.i++]=y*32767;if(this.i===640){const o=this.b.slice();this.port.postMessage({p:o.buffer,r:Math.sqrt(this.e/640)},[o.buffer]);this.i=0;this.e=0}}}return true}})`;
let oqimM, tugun, mikTugun, ishchiBor;
async function mikOch() {
  if (oqimM) return;
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('https');
  const oq = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  if (!ishchiBor) { await AC.audioWorklet.addModule('data:text/javascript;base64,' + btoa(ISHCHI)); ishchiBor = true; }
  oqimM = oq; tugun = AC.createMediaStreamSource(oq); mikTugun = new AudioWorkletNode(AC, 'mik', { numberOfOutputs: 0 }); tugun.connect(mikTugun);
  mikTugun.port.onmessage = e => {
    mikSath = e.data.r;
    if (!S || !S.tayyor || S.pauza) return;
    if (X.navbat && gapiryapti()) return;
    yubor({ realtimeInput: { audio: { data: b64(e.data.p), mimeType: 'audio/pcm;rate=16000' } } });
    // mahalliy sezgi: gap tugadi, javob kutilmoqda
    const n = performance.now();
    if (mikSath > .02) { S.gapS ||= n; S.gapO = n; }
    else if (S.gapS && n - S.gapO > 800) { if (S.gapO - S.gapS > 250 && !gapiryapti()) S.oylaT = n; S.gapS = 0; }
  };
}
function mikYop() { oqimM?.getTracks().forEach(t => t.stop()); tugun?.disconnect(); if (mikTugun) mikTugun.port.onmessage = null; oqimM = tugun = mikTugun = null; mikSath = 0; }
function b64(ab) { let s = ''; for (const c of new Uint8Array(ab)) s += String.fromCharCode(c); return btoa(s); }

/* ---------- Gemini Live ---------- */
// Model yoki sozlama qabul qilinmasa keyingisi sinaladi, ishlagani eslab qolinadi.
const USLUB = [['gemini-live-1', 1], ['gemini-4-live', 1], ['gemini-3.8-live', 1], ['gemini-live-1', 0], ['gemini-3.8-live', 0]];
let S = null;
const yubor = o => { if (S?.ws?.readyState === 1) S.ws.send(JSON.stringify(o)); };
const buyruq = t => yubor({ realtimeInput: { text: t } });

function sozlama(model, toliq) {
  const setup = {
    model: 'models/' + model,
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: X.ovoz } } } },
    systemInstruction: { parts: [{ text: MIYA.prompt(X, S.rejim, S.mavzu, S.tutqich ? '' : S.suhbat.slice(-14).map(q => `${q.k ? "O'quvchi" : 'Ustoz'}: ${q.m}`).join('\n').slice(-4000), toliq) }] },
    inputAudioTranscription: {}, outputAudioTranscription: {},
    sessionResumption: S.tutqich ? { handle: S.tutqich } : {}
  };
  if (toliq) Object.assign(setup, {
    tools: MIYA.VOSITA,
    contextWindowCompression: { triggerTokens: '48000', slidingWindow: { targetTokens: '24000' } },
    realtimeInputConfig: { automaticActivityDetection: { endOfSpeechSensitivity: 'END_SENSITIVITY_LOW', silenceDurationMs: 900, prefixPaddingMs: 200 } }
  });
  return { setup };
}

function ulan(urinish = 0) {
  const s = S; if (!s) return;
  clearTimeout(s.qayta); s.tayyor = false;
  const eski = s.ws; if (eski) { eski.onclose = eski.onmessage = null; try { eski.close(); } catch {} }
  const [model, toliq] = USLUB[X.uslub] || USLUB[X.uslub = 0];
  const ws = s.ws = new WebSocket(`wss://${HOST}/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(X.key)}`);
  const vaqt = setTimeout(() => { if (!s.tayyor && s.ws === ws) uzildi({ code: 1006, reason: 'timeout' }); }, 15000);
  ws.onopen = () => ws.send(JSON.stringify(sozlama(model, toliq)));
  let zanjir = Promise.resolve(); // Blob kelsa ham xabarlar tartibi buzilmaydi
  ws.onmessage = e => { zanjir = zanjir.then(async () => { const m = JSON.parse(typeof e.data === 'string' ? e.data : await new Response(e.data).text()); if (S === s && s.ws === ws) qabul(m, vaqt); }).catch(x => console.error(x)); };
  ws.onclose = e => { clearTimeout(vaqt); zanjir.then(() => uzildi(e)); };

  function uzildi(e) {
    if (S !== s || s.ws !== ws || s.pauza) return;
    ws.onclose = null; const r = e.reason || '';
    const oldTayyor = s.tayyor; s.tayyor = false;
    if (/api key|api_key|unauthenticated|credential|permission/i.test(r)) return tugat(XATO.kalit(r));
    if (/quota|exhausted|rate limit|billing/i.test(r)) return tugat(XATO.limit(r));
    if (/location|region|country/i.test(r)) return tugat(XATO.hudud(r));
    if (!navigator.onLine) return tugat(XATO.net(r));
    if (!oldTayyor && s.tutqich) { s.tutqich = ''; return ulan(urinish); } // eskirgan davom belgisi
    const sozXato = [1007, 1008].includes(e.code);
    if (sozXato && (!oldTayyor || e.code === 1007) && X.uslub < USLUB.length - 1) { X.uslub++; saqla(); return ulan(0); }
    if (urinish >= 3) { if (sozXato) { X.uslub = 0; saqla(); } return tugat(XATO.aloqa(`${e.code} ${r}`)); }
    $('holat').textContent = 'Aloqa tiklanmoqda...';
    s.qayta = setTimeout(() => ulan(urinish + 1), [300, 1500, 4000][urinish]);
  }
}

function qabul(m, vaqt) {
  const s = S;
  if (m.setupComplete) {
    clearTimeout(vaqt); s.tayyor = true;
    if (s.birinchi) { s.birinchi = false; s.oylaT = performance.now(); buyruq(`[Dars boshlandi] ${MIYA.REJIM[s.rejim].boshla(s.mavzu)}`); }
    else if (s.kutgan) { buyruq(s.kutgan); s.kutgan = ''; }
    else if (!s.tutqich && s.suhbat.length) buyruq('[Aloqa tiklandi] Bir gapda qayerda to\'xtaganimizni ayt va davom et.');
    return;
  }
  const u = m.sessionResumptionUpdate; if (u?.resumable && u.newHandle) s.tutqich = u.newHandle;
  if (m.goAway) { s.ketish = performance.now() + Math.max(500, (parseFloat(m.goAway.timeLeft) || 10) * 1000 - 2500); }
  if (m.toolCall) m.toolCall.functionCalls?.forEach(vosita);
  const c = m.serverContent; if (!c) return;
  if (c.interrupted) { jim(); s.ochiq = null; }
  if (c.inputTranscription?.text) yoz(1, c.inputTranscription.text);
  const t0 = navbatVaqt;
  for (const p of c.modelTurn?.parts || []) if (p.inlineData?.data && !p.thought) { s.oylaT = 0; ijro(p.inlineData.data); }
  if (c.outputTranscription?.text) { matnlar.push({ t: Math.max(AC.currentTime, t0), m: c.outputTranscription.text, yangi: !s.ochiq || s.ochiq.k }); yoz(0, c.outputTranscription.text); }
  if (c.turnComplete) s.ochiq = null;
}
function yoz(k, m) { // suhbat daftari
  if (!S.ochiq || S.ochiq.k !== k) S.suhbat.push(S.ochiq = { k, m: '' });
  S.ochiq.m = (S.ochiq.m + m).replace(/\s+/g, ' ').trimStart();
  if (k) { $('siz').textContent = 'Siz: ' + S.ochiq.m; }
  X.suhbat = S.suhbat.slice(-200);
}

async function vosita(c) {
  const a = c.args || {}, s = S; let r = { natija: 'ok' }, reja = 'SILENT';
  if (c.name === 'doska') doska(a.sarlavha, a.matn);
  else if (c.name === 'kayfiyat') { kayf = a.holat; kayfVaqt = performance.now() / 1000 + 7; }
  else if (c.name === 'natija') {
    const ball = Math.max(0, Math.min(100, Math.round(+a.ball || 0))), m = topMavzu(a.mavzu);
    X.natija[m] = { ball, sana: bugun() }; if (a.xato) X.xato = [...X.xato, `${m}: ${a.xato}`].slice(-20); saqla();
    doska(m, `${ball} / 100${ball >= 70 ? ', o\'tdingiz' : ', takrorlaymiz'}${a.xato ? `\n${a.xato}` : ''}`);
    kayf = ball >= 70 ? 'xursand' : 'jiddiy'; kayfVaqt = performance.now() / 1000 + 6;
  } else if (c.name === 'internet') { reja = 'WHEN_IDLE'; r = await qidir(a.savol); }
  else r = { xato: "bunday vosita yo'q" };
  if (S === s) yubor({ toolResponse: { functionResponses: [{ id: c.id, name: c.name, response: r, scheduling: reja }] } });
}
const topMavzu = n => { const q = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''), hammasi = DASTUR.flatMap(b => b[1]); return hammasi.find(m => q(m) === q(n)) || String(n || 'Umumiy').slice(0, 80); };
function doska(b, m, havola = []) {
  $('dBosh').textContent = b || ''; $('dMatn').textContent = String(m || '').replace(/\\n/g, '\n').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');
  $('manba').replaceChildren(...havola.map(h => { const a = document.createElement('a'); a.href = h.uri; a.target = '_blank'; a.rel = 'noopener'; a.textContent = h.title || h.uri; return a; }));
  $('doska').hidden = false; $('asos').classList.add('keng');
}
async function qidir(savol) {
  try {
    const j = await (await fetch(`https://${HOST}/v1beta/models/gemini-flash-latest:generateContent`, { method: 'POST', signal: AbortSignal.timeout(25000), headers: { 'content-type': 'application/json', 'x-goog-api-key': X.key }, body: JSON.stringify({ contents: [{ parts: [{ text: `${savol}\n\nGoogle qidiruvidan foydalan. O'zbek tilida, ko'pi bilan 5 gap. Har raqamning manbasi va yilini ayt. Topilmasa, topilmadi de.` }] }], tools: [{ google_search: {} }] }) })).json();
    if (j.error) throw new Error(j.error.message);
    const k = j.candidates[0], matn = (k.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
    const hav = (k.groundingMetadata?.groundingChunks || []).map(g => g.web).filter(w => /^https?:/.test(w?.uri)).slice(0, 4);
    if (!matn) throw new Error("bo'sh javob");
    if (hav.length) doska(savol, matn.length > 420 ? matn.slice(0, 420).replace(/\s\S*$/, '') + '...' : matn, hav);
    return { javob: matn, manbalar: hav.map(h => h.title), eslatma: hav.length ? '' : "Manba topilmadi, buni o'quvchiga ayt" };
  } catch (e) { return { xato: `Qidiruv ishlamadi (${e.message}). O'quvchiga tekshirib bo'lmaganini ayt, raqam o'ylab topma.` }; }
}

/* ---------- har kadrda: holat, matn, og'iz ---------- */
function oqi() {
  if (AC && gapiryapti()) { analiz.getFloatTimeDomainData(buf); let e = 0; for (const v of buf) e += v * v; sath += (Math.min(1, Math.sqrt(e / 512) * 5) - sath) * .45; } else sath *= .8;
  if (!S) return;
  while (matnlar.length && matnlar[0].t <= AC.currentTime) { const q = matnlar.shift(); gapMatn = (q.yangi ? '' : gapMatn) + q.m; $('gapM').textContent = gapMatn.trim(); }
  if (S.pauza) return;
  const n = performance.now();
  const h = gapiryapti() ? 'gapir' : !S.tayyor ? 'ulan' : S.oylaT && n - S.oylaT < 9000 ? 'oyla' : 'tingla';
  if (h !== H.v) { holat(h); if (h === 'tingla' && S.miksiz) $('holat').textContent = "Mikrofon yo'q, savolni yozing"; }
  if (S.ketish && (n > S.ketish || (!gapiryapti() && !S.oylaT && !S.gapS))) { S.ketish = 0; ulan(); }
}
let gapMatn = '';

/* ---------- dars ---------- */
const XATO = {
  kalit: x => ({ n: "Kalit qabul qilinmadi", m: "Kalit noto'g'ri, o'chirilgan yoki cheklangan. Yangisini kiriting.", x, t: 'Kalitni kiritish', f: kalitSora }),
  limit: x => ({ n: 'Bugungi limit tugadi', m: "Google bepul limitni tugatdi. Birozdan keyin urinib ko'ring yoki AI Studio'da to'lovni yoqing.", x, t: 'Qayta urinish', f: () => boshla(oxR, oxM) }),
  hudud: x => ({ n: 'Hududdan ochilmadi', m: "Google bu joylashuvdan ruxsat bermadi. VPN yoqilgan bo'lsa o'chiring.", x, t: 'Qayta urinish', f: () => boshla(oxR, oxM) }),
  net: x => ({ n: "Internet yo'q", m: 'Internetni tekshirib, qayta boshlang.', x, t: 'Qayta urinish', f: () => boshla(oxR, oxM) }),
  aloqa: x => ({ n: 'Ustozga ulanib bo\'lmadi', m: "Internetni tekshiring. Takrorlansa, pastdagi yozuvni Claude'ga yuboring.", x, t: 'Qayta urinish', f: () => boshla(oxR, oxM) })
};
function xato(o) { $('xato').hidden = !o; if (!o) return; $('xNom').textContent = o.n; $('xMatn').textContent = o.m; $('xXom').textContent = o.x || ''; $('xTugma').textContent = o.t; $('xTugma').onclick = () => { xato(); o.f(); }; }
let oxR = 'dars', oxM = '', qulf, band = false;
async function boshla(rejim = 'dars', mavzu = '') {
  oxR = rejim; oxM = mavzu; xato();
  if (!X.key) return kalitSora();
  if (band) return; band = true;
  try {
    if (S) tugat();
    const ochildi = ovozOch(); // iPhone uchun bosish paytida chaqiriladi
    holat('ulan'); korinish(true);
    await ochildi; qongiroq();
    let miksiz = false;
    try { await mikOch(); } catch (e) { miksiz = true; mikYop(); console.warn('mikrofon', e); $('yozbox').hidden = false; }
    S = { rejim, mavzu, birinchi: true, suhbat: [], tutqich: '', miksiz, vaqt: Date.now(), kutgan: '' };
    gapirgan = 0; gapMatn = ''; $('gapM').textContent = ''; $('siz').textContent = '';
    $('nom').textContent = mavzu || MIYA.REJIM[rejim].nom;
    if (mavzu) { X.oxirgi = mavzu; saqla(); }
    ulan(); ekranQulf();
  } finally { band = false; }
}
const ekranQulf = async () => { try { qulf = await navigator.wakeLock?.request('screen'); } catch {} };
function hisob() { if (!S?.vaqt) return; const b = X.sarf[bugun()] ||= { d: 0, g: 0 }; b.d += (Date.now() - S.vaqt) / 6e4; b.g += gapirgan / 60; gapirgan = 0; S.vaqt = S.pauza ? 0 : Date.now(); X.sarf = Object.fromEntries(Object.entries(X.sarf).sort().slice(-31)); saqla(); }
function tugat(x) {
  if (S) { hisob(); clearTimeout(S.qayta); const w = S.ws; S = null; if (w) { w.onclose = w.onmessage = null; try { w.close(); } catch {} } }
  if (AC) jim(); mikYop(); qulf?.release?.().catch(() => {}); holat('kut'); korinish(false); xato(x);
}
function pauza() {
  if (!S) return;
  if (!S.pauza) { hisob(); S.pauza = true; S.vaqt = 0; clearTimeout(S.qayta); const w = S.ws; if (w) { w.onclose = null; try { w.close(); } catch {} } S.tayyor = false; S.ochiq = null; S.oylaT = 0; jim(); mikYop(); holat('tanaffus'); }
  else davom();
  pBelgi();
}
async function davom(savol) {
  const s = S; s.pauza = false; s.vaqt = Date.now(); s.kutgan = savol || '[Pauza tugadi] Bir gapda qayerda to\'xtaganimizni eslatib, davom et.'; s.oylaT = performance.now(); holat('ulan'); pBelgi();
  await ovozOch(); if (!s.miksiz) try { await mikOch(); } catch { s.miksiz = true; $('yozbox').hidden = false; }
  if (S === s && !s.pauza) ulan();
}
const pBelgi = () => { $('pIk').setAttribute('href', S?.pauza ? '#i-play' : '#i-pauza'); $('bPauza').setAttribute('aria-label', S?.pauza ? 'Davom etish' : 'Pauza'); };
function korinish(dars) {
  for (const i of ['kirish', 'rejim', 'boshla']) $(i).hidden = dars;
  for (const i of ['boshqar', 'gap', 'siz']) $(i).hidden = !dars;
  if (!dars) { $('yozbox').hidden = true; $('nom').textContent = 'Marketing ustozi'; }
  $('doska').hidden = true; $('asos').classList.remove('keng'); pBelgi();
  const bor = Object.keys(X.natija).length || X.oxirgi;
  $('boshlaM').textContent = bor ? 'Darsni davom ettirish' : 'Darsni boshlash';
  $('salom').textContent = X.oxirgi ? `Oxirgi mavzu: ${X.oxirgi}` : "Marketingni gaplashib o'rganamiz";
}

/* ---------- oynalar ---------- */
const och = i => $(i).open || $(i).showModal();
function kalitSora() { $('kXato').hidden = true; $('kalit').value = ''; och('oKalit'); }
// Nusxada qolgan bo'shliq, qo'shtirnoq yoki "KEY=" qo'shimchasi olib tashlanadi.
const kalitToza = v => v.replace(/[\s"'`\u200b-\u200d\ufeff]/g, '').replace(/^\w*key[=:]/i, '');
$('kalit').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('kSaqla').click(); } };
$('kKorsat').onclick = () => { const k = $('kalit'), y = k.type === 'password'; k.type = y ? 'text' : 'password'; $('kKorsat').textContent = y ? 'Yashirish' : "Ko'rsatish"; };
$('kQoy').onclick = async () => { try { $('kalit').value = kalitToza(await navigator.clipboard.readText()); } catch { $('kXato').textContent = "Brauzer nusxani o'qishga ruxsat bermadi. Maydonni bosib turib, \"Paste\" yoki Ctrl+V qiling."; $('kXato').hidden = false; $('kalit').focus(); } };
$('kSaqla').onclick = async () => {
  const k = kalitToza($('kalit').value), x = $('kXato'), b = $('kSaqla'); x.hidden = true;
  const rad = m => { x.textContent = m; x.hidden = false; x.scrollIntoView({ block: 'nearest' }); };
  if (!k) return rad('Avval kalitni maydonga qo\'ying.');
  if (/\.\.\.|…|\*|•/.test(k)) return rad("Bu kalitning qisqartirilgan ko'rinishi. AI Studio'da kalit yonidagi nusxa olish belgisini bosib, to'liq kalitni oling.");
  if (/^https?:/i.test(k)) return rad("Bu havola, kalit emas. Kalit bitta uzun harf va raqamlar qatori bo'ladi.");
  if (k.length < 25) return rad(`Kalit juda qisqa (${k.length} belgi). To'liq nusxa oling.`);
  b.disabled = true; b.textContent = 'Tekshirilmoqda...'; let sabab = '';
  try { const r = await fetch(`https://${HOST}/v1beta/models?pageSize=1`, { headers: { 'x-goog-api-key': k }, signal: AbortSignal.timeout(15000) }); if (!r.ok && [400, 401, 403].includes(r.status)) { const j = await r.json().catch(() => ({})); sabab = /location/i.test(j.error?.message) ? "Google bu joylashuvdan ruxsat bermadi. VPN yoqilgan bo'lsa o'chiring." : "Google bu kalitni qabul qilmadi. To'liq nusxa oling yoki yangi kalit yarating."; sabab += ` (Google javobi: ${r.status} ${j.error?.message || ''})`; } }
  catch { sabab = CHEKLI ? "Bu oldindan ko'rish oynasi Google bilan aloqani to'sib qo'ydi. Faylni yuklab olib, Chrome'da oching." : "Google bilan aloqa bo'lmadi. Internetni yoki VPN'ni tekshiring."; }
  b.disabled = false; b.textContent = 'Tekshirib saqlash';
  if (sabab) return rad(sabab);
  X.key = k; X.uslub = 0; saqla(); $('kalit').value = ''; $('oKalit').close(); xato();
  $('holat').textContent = 'Kalit saqlandi. Endi darsni boshlang.';
};
$('bDastur').onclick = () => {
  const jami = DASTUR.flatMap(b => b[1]), otdi = jami.filter(m => X.natija[m]?.ball >= 70).length;
  $('dHol').textContent = `${jami.length} mavzudan ${otdi} tasi o'tilgan. O'tish bali 70. Mavzuni bossangiz, dars boshlanadi.`;
  $('dRoyxat').replaceChildren(...DASTUR.map(([nom, ms], i) => {
    const d = document.createElement('div'); d.className = 'bosqich'; const h = document.createElement('h3'); h.textContent = `${i}-bosqich. ${nom}`; d.append(h);
    ms.forEach(m => { const b = document.createElement('button'), r = X.natija[m]; b.className = 'mavzu' + (r?.ball >= 70 ? ' ok' : ''); const s = document.createElement('span'); s.textContent = m; b.append(s); if (r) { const t = document.createElement('b'); t.textContent = `${r.ball} ball`; b.append(t); } b.onclick = () => { $('oDastur').close(); boshla('dars', m); }; d.append(b); });
    return d;
  })); och('oDastur');
};
const suhbat = () => S?.suhbat.length ? S.suhbat : X.suhbat;
$('bSuhbat').onclick = () => {
  const q = suhbat(); $('sNusxa').hidden = !q.length; $('sNusxa').textContent = 'Nusxa olish';
  $('sRoyxat').replaceChildren(...(q.length ? q : [{ m: "Hali suhbat yo'q. Birinchi darsdan keyin matni shu yerda turadi." }]).map(o => { const d = document.createElement('div'); d.className = 'satr'; if ('k' in o) { const b = document.createElement('b'); b.textContent = o.k ? 'Siz' : 'Ustoz'; d.append(b); } const p = document.createElement('p'); p.textContent = o.m; d.append(p); return d; })); och('oSuhbat');
};
$('sNusxa').onclick = async () => { try { await navigator.clipboard.writeText(suhbat().map(o => `${o.k ? 'Siz' : 'Ustoz'}: ${o.m}`).join('\n\n')); $('sNusxa').textContent = 'Nusxa olindi'; } catch { $('sNusxa').textContent = "Nusxa olinmadi, matnni qo'lda belgilang"; } };
[['Charon', 'Charon, past, vazmin'], ['Orus', 'Orus, qat\'iy'], ['Puck', 'Puck, quvnoq'], ['Fenrir', 'Fenrir, jo\'shqin'], ['Kore', 'Kore, aniq'], ['Aoede', 'Aoede, yengil'], ['Zephyr', 'Zephyr, yorqin']].forEach(([v, m]) => $('ovoz').add(new Option(m, v)));
$('bSozla').onclick = () => {
  hisob(); $('ovoz').value = X.ovoz; $('navbat').checked = X.navbat; $('ext').value = X.ext;
  const b = X.sarf[bugun()] || { d: 0, g: 0 }, oy = Object.entries(X.sarf).filter(([k]) => k.slice(0, 7) === bugun().slice(0, 7)).reduce((a, [, v]) => ({ d: a.d + v.d, g: a.g + v.g }), { d: 0, g: 0 });
  $('sarf').textContent = `Bugun ${Math.round(b.d)} daqiqa, shu oy ${Math.round(oy.d)} daqiqa. Pullik tarifda ovoz uchun taxminan $${(oy.d * .005 + oy.g * .018).toFixed(2)}, matn hisobi alohida. Bepul tarifda 0.`;
  och('oSozla');
};
$('ovoz').onchange = e => { X.ovoz = e.target.value; saqla(); };
$('navbat').onchange = e => { X.navbat = e.target.checked; saqla(); };
$('ext').onchange = e => { X.ext = e.target.value.trim(); saqla(); };
$('sSinov').onclick = async () => { await ovozOch(); qongiroq(); $('sSinov').textContent = AC.state === 'running' ? "Eshitilmasa, qurilma ovozini ko'taring" : 'Brauzer ovozni to\'sdi'; };
$('sKalit').onclick = () => { $('oSozla').close(); kalitSora(); };
let rost = 0;
$('sTozala').onclick = e => { if (Date.now() - rost > 4000) { rost = Date.now(); e.target.textContent = "Rostdan o'chirish"; setTimeout(() => e.target.textContent = "Natijalarni o'chirish", 4000); return; } rost = 0; X.natija = {}; X.xato = []; X.oxirgi = ''; X.suhbat = []; saqla(); e.target.textContent = "O'chirildi"; if (!S) korinish(false); };
document.querySelectorAll('[data-yop]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => e.target === d && d.close()));

Object.entries(MIYA.REJIM).slice(1).forEach(([k, r]) => { const b = document.createElement('button'); b.textContent = r.nom; b.onclick = () => boshla(k); $('rejim').append(b); });
$('boshla').onclick = () => boshla('dars', '');
$('bPauza').onclick = pauza; $('bTugat').onclick = () => tugat();
$('dYop').onclick = () => { $('doska').hidden = true; $('asos').classList.remove('keng'); };
$('bYoz').onclick = () => { const y = $('yozbox'); y.hidden = !y.hidden; if (!y.hidden) $('yozuv').focus(); };
$('yozuv').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('yYubor').click(); } };
$('yYubor').onclick = () => {
  const m = $('yozuv').value.trim(); if (!m || !S) return; $('yozuv').value = '';
  jim(); S.ochiq = null; yoz(1, m); S.ochiq = null; S.oylaT = performance.now();
  if (S.pauza) davom(m); else if (S.tayyor) buyruq(m); else S.kutgan = m;
};
addEventListener('online', () => S && !S.pauza && !S.tayyor && ulan());
document.addEventListener('visibilitychange', () => { if (document.hidden) hisob(); else if (S && !S.pauza) { AC.resume(); ekranQulf(); } });
addEventListener('pagehide', () => hisob());

$('chekli').hidden = !CHEKLI;
korinish(false); requestAnimationFrame(chiz);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
