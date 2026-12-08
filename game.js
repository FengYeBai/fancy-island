'use strict';
/* ふぁんしーあいらんど (Fancy Island) — lomando.com 致敬重製 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ================= 存檔 ================= */
const SAVE_KEY = 'lomando_fancyisland_v1';
const DEF = { hp: 100, maxhp: 100, codes: {}, gun: false, sword: false, talisman: 2, flags: {}, seen: {}, cleared: false };
const clone = o => JSON.parse(JSON.stringify(o));
function load() {
  try { return Object.assign(clone(DEF), JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); }
  catch (e) { return clone(DEF); }
}
let S = load();
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function resetSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } S = load(); }

const CODES = { 1: 'FAN', 2: 'CY', 3: 'ISL', 4: 'AND' };
const GATE_PASS = 'FANCYISLAND';
const FINAL_CODE = 'NOHITO';

/* ================= 角色資料 ================= */
const MON = {
  mimi: { name: 'ミミちゃん（咪咪）', desc: '幻想島的官方吉祥物，貓耳少女。開園當天在門口迎接遊客。如今她的笑容仍印在每一張褪色的海報上。' },
  yukihito: { name: '幸人（Yukihito）', desc: '幻想島的經理。實現了夢想卻目睹它崩壞。晚年受憂鬱症折磨，於 2010 年 4 月 4 日被復仇的人偶亡靈殺害。' },
  doll: { name: '祖父的人偶', desc: '幸人的祖父留下的人偶。幸人相信它擁有「特殊力量」並會對他說話。3 月 15 日被燒毀於神社，卻化為復仇的亡靈。' },
  ghostboy: { name: '幽靈少年（文章神）', desc: '出現在解謎提示影片中的提示角色。舞姿十分魔性，略獵奇的外表與友好的行為形成強烈反差，因而被暱稱為「文章神」。' },
  ellis: { name: 'Ellis', desc: '留著黑長直髮的女性怪物。臉被頭髮遮住，只露出漆黑的嘴唇。守在迷宮的最深處。' },
  petit: { name: 'Petit', desc: '類似老人的怪物。不急著擊敗它就會阻礙前進，並繁殖出許多奇怪的東西。繁殖時會低聲發出怪聲，原因不明。' },
  mandlake: { name: 'Mandlake', desc: '無法被擊敗的怪物。只要看見它，遊戲便宣告失敗。「この警告信号は品質管理用の信号であります」。' },
  hanged: { name: '吊死鬼', desc: '保持吊死姿態的黑長直髮女子。總是在洗手間最靠門的隔間裡輕輕搖晃。' },
  tamoru: { name: 'Tamoru', desc: '沒有鼻子的女子——人偶作家來不及完成她。任何攻擊都無效，只能利用房間的機關擊敗她。' },
  tomato: { name: 'Tomato Onna（番茄女）', desc: '頭上滿是血液的女子。可以用找到的槍擊敗她。' },
  jker: { name: 'J-ker', desc: '長得像殭屍的女高中生，渾身是血。可以用找到的槍擊敗她。' },
  shinshutsu: { name: '神出鬼沒', desc: '長髮、沒有眼睛的女性生物。會忽隱忽現地逼近。可以用找到的槍擊敗她。' },
  grandpa: { name: '黑暗祖父', desc: '藏身黑暗中的老人，眼裡閃著紅光。可以用槍擊敗他。' },
  ichimatsu: { name: '市松人偶', desc: '穿著紅色和服的市松人偶。會蹲低身子後跳躍攻擊玩家——看準時機防禦。' },
  mk2: { name: 'Mk-2', desc: '玩偶的隨從。攻擊對它無效，只有在市松人偶被擊敗後它才會消失。' },
  ichimatsuko_s: { name: 'Ichimatsuko（小）', desc: '穿著和服的洋娃娃怪物，出現在 Mogurataki 舞台上。' },
  kageboshi: { name: 'Kageboshi（影法師）', desc: '影子般的存在。會用各種方式在玩家眼前製造出奇怪的東西。' },
  karasu: { name: '鴉', desc: '看起來像黑長直髮、伸著舌頭的女人頭顱。如果不迅速打敗它，就會受到攻擊。' },
  lady404: { name: '404 女士', desc: '嘴上蒙著東西、手裡拿著剪刀的女人。很長一段時間只存在於隱藏頁面，要輸入特定 URL 才找得到。2015 年 9 月 20 日的更新後，點了（偽造的）廣告也會遇見她。' },
  nini: { name: '泥泥', desc: '面部遭到極大損壞的女性，一隻眼球露出眼眶。也曾出現過健康的版本，但只露出雙眼。' },
  eyeball: { name: '浮游眼球', desc: '在園內四處飄蕩的低等靈。Petit 與皮耶山神都會製造它們。' },
  eyedaddy: { name: 'Eyedaddy', desc: 'Ujinoma 神社的第一守衛。滿臉的眼睛與八隻腳。擊敗它後可以得到能斬斷神明的魔法劍。' },
  ichimatsuko: { name: 'Ichimatsuko', desc: '神社的第二守衛，市松人偶的真身。咧嘴笑著，伸長的手臂會掐住訪客的脖子。' },
  pieyama: { name: '皮耶山神（Pieyama God）', desc: '自稱「魔術師」的進化程度較低的神。幸人死後完全掌控了樂園，把亡靈囚禁其中。普通的攻擊對祂無效。' },
  heart: { name: '混沌之心', desc: '在隱藏頁面 chaos.html 中跳動的心臟。chaoschaoschaoschaos……' },
};
const ORDER = ['mimi', 'yukihito', 'doll', 'ghostboy', 'ellis', 'petit', 'mandlake', 'hanged', 'tamoru', 'tomato', 'jker', 'shinshutsu', 'grandpa', 'ichimatsu', 'mk2', 'ichimatsuko_s', 'kageboshi', 'karasu', 'lady404', 'nini', 'eyeball', 'eyedaddy', 'ichimatsuko', 'pieyama', 'heart'];

function art(id, w, h, cls = '') {
  const c = document.createElement('canvas');
  c.width = w; c.height = h; if (cls) c.className = cls;
  Art.draw[id](c.getContext('2d'), w, h);
  return c;
}
function meet(id) { if (!S.seen[id]) { S.seen[id] = 1; save(); } }

/* ================= 計時器 / 覆蓋層 ================= */
let epoch = 0;
const tmr = new Set();
function later(fn, ms) {
  const ep = epoch;
  const t = setTimeout(() => { tmr.delete(t); if (ep === epoch) fn(); }, ms);
  tmr.add(t); return t;
}
function every(fn, ms) { const t = setInterval(fn, ms); tmr.add(t); return t; }
function clearAll() { tmr.forEach(t => { clearTimeout(t); clearInterval(t); }); tmr.clear(); epoch++; }

const OV = $('#overlay');
const main = $('#main');
function overlay(cls) {
  OV.innerHTML = ''; OV.className = 'show ' + (cls || '');
  const d = document.createElement('div'); d.className = 'ov-inner'; OV.appendChild(d); return d;
}
function closeOverlay() { OV.className = ''; OV.innerHTML = ''; }

function toast(msg, ms = 2800) {
  const t = $('#toast'); t.innerHTML = msg; t.className = 'show';
  clearTimeout(toast._t); toast._t = setTimeout(() => t.className = '', ms);
}

function say(lines, cb, opt = {}) {
  if (typeof lines === 'string') lines = [lines];
  const box = overlay('msg ' + (opt.cls || ''));
  if (opt.pic) { box.appendChild(art(opt.pic, 320, 320, 'msg-art')); meet(opt.pic); }
  const p = document.createElement('div'); p.className = 'msg-text'; box.appendChild(p);
  const btn = document.createElement('button'); btn.className = 'btn'; box.appendChild(btn);
  let i = 0;
  const show = () => { p.innerHTML = lines[i]; btn.textContent = i < lines.length - 1 ? '▼ 繼續' : 'OK'; };
  show();
  btn.onclick = () => {
    Snd.blip(); i++;
    if (i < lines.length) show(); else { closeOverlay(); cb && cb(); }
  };
}
function choose(text, opts, pic) {
  const box = overlay('msg');
  if (pic) { box.appendChild(art(pic, 300, 300, 'msg-art')); meet(pic); }
  box.insertAdjacentHTML('beforeend', `<div class="msg-text">${text}</div><div class="choices"></div>`);
  const ch = $('.choices', box);
  opts.forEach(([label, fn]) => {
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label;
    b.onclick = () => { Snd.blip(); closeOverlay(); fn && fn(); };
    ch.appendChild(b);
  });
}

/* ================= 狀態變化 ================= */
function flashHurt() {
  document.body.classList.remove('hurtfx'); void document.body.offsetWidth; document.body.classList.add('hurtfx');
}
function hurt(n) {
  S.hp = Math.max(0, S.hp - n); save(); Snd.hurt(); flashHurt(); renderHud();
  if (S.hp <= 0) { gameOver('你的意識被樂園的黑暗吞噬了……', 'yukihito'); return true; }
  return false;
}
function heal(n) { S.hp = Math.min(S.maxhp, S.hp + n); save(); Snd.heal(); renderHud(); }

function gameOver(reason, pic) {
  clearAll(); Snd.mood('none'); Snd.scream();
  const box = overlay('gameover');
  if (pic) box.appendChild(art(pic, 420, 420, 'go-art'));
  box.insertAdjacentHTML('beforeend', `<h1>GAME OVER</h1><p>${reason}</p><button class="btn" id="goRetry">從園內地圖重新開始</button>`);
  $('#goRetry').onclick = () => { S.hp = S.maxhp; save(); closeOverlay(); go(S.flags.entered ? 'map' : 'index'); };
}

function jumpscare(id, opt = {}, cb) {
  const { dmg = 0, ms = 950 } = opt;
  meet(id);
  const box = overlay('scare');
  box.appendChild(art(id, 600, 600, 'scare-img'));
  Snd.scream();
  later(() => { closeOverlay(); if (dmg && hurt(dmg)) return; cb && cb(); }, ms);
}

function getCode(n, cb) {
  S.codes[n] = true; save(); renderHud(); Snd.ok();
  const box = overlay('codeget');
  box.innerHTML = `<div class="cg-label">CODE ${n} / 4</div><div class="cg-code">${CODES[n]}</div><p>你取得了至關重要的代碼。</p><button class="btn">OK</button>`;
  $('button', box).onclick = () => { Snd.blip(); closeOverlay(); cb ? cb() : render(); };
}

/* ================= 小遊戲：消滅鬼魂 ================= */
function dispel(id, opt, onWin, onLose) {
  const { hits = 5, time = 6000, size = 200, spawn = null, dmg = 15, title = '快點擊鬼魂，把它消滅！' } = opt || {};
  const ep = epoch; meet(id);
  const box = overlay('arena');
  box.innerHTML = `<div class="arena-top"><span>${title}</span><span class="hitcount"></span></div><div class="timebar"><i></i></div>`;
  const field = document.createElement('div'); field.className = 'field'; box.appendChild(field);
  const mon = art(id, size, size, 'mon'); field.appendChild(mon);
  let left = hits, done = false, spawner = null;
  const t0 = performance.now();
  const upd = () => $('.hitcount', box).textContent = `剩餘 ${left}`;
  const place = () => { mon.style.left = (4 + Math.random() * 70) + '%'; mon.style.top = (4 + Math.random() * 58) + '%'; };
  place(); upd();
  mon.addEventListener('pointerdown', e => {
    e.stopPropagation(); if (done) return;
    left--; Snd.hit(); mon.classList.remove('hitfx'); void mon.offsetWidth; mon.classList.add('hitfx'); upd();
    if (left <= 0) win(); else place();
  });
  field.addEventListener('pointerdown', () => { if (!done) Snd.miss(); });
  if (spawn) {
    meet('eyeball');
    spawner = every(() => {
      if (done) return;
      const kind = spawn === 'clutter' ? pick(['eyeball', 'mk2', 'doll', 'heart']) : pick(['eyeball', 'eyeball', 'petit']);
      const sz = rnd(60, 110);
      const c = art(kind, sz, sz, 'spawn');
      c.style.left = (Math.random() * 88) + '%'; c.style.top = (Math.random() * 82) + '%';
      c.style.transform = `rotate(${rnd(-30, 30)}deg)`;
      c.addEventListener('pointerdown', e => { e.stopPropagation(); Snd.blip(); c.remove(); });
      field.appendChild(c);
      if (spawn === 'petit') Snd.whisper();
      if ($$('.spawn', field).length > 16) { $$('.spawn', field).slice(0, 4).forEach(x => x.remove()); if (hurt(4)) done = true; }
    }, spawn === 'petit' ? 650 : 800);
  }
  const loop = () => {
    if (done || ep !== epoch) return;
    const el = (performance.now() - t0) / time;
    $('.timebar i', box).style.width = Math.max(0, 100 - el * 100) + '%';
    if (el >= 1) { lose(); return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  function stop() { done = true; if (spawner) { clearInterval(spawner); tmr.delete(spawner); } }
  function win() { stop(); Snd.vanish(); mon.classList.add('vanish'); $$('.spawn', field).forEach(x => x.classList.add('vanish')); later(() => { closeOverlay(); onWin && onWin(); }, 750); }
  function lose() { stop(); jumpscare(id, { dmg }, () => onLose && onLose()); }
}

/* ================= 小遊戲：射擊 ================= */
function shooting(list, onDone) {
  const ep = epoch;
  const box = overlay('range');
  box.innerHTML = `<div class="arena-top"><span class="rg-name"></span><span>點擊逼近的敵人開槍！</span></div><div class="ehp"><i></i></div>`;
  const field = document.createElement('div'); field.className = 'field range-field'; box.appendChild(field);
  let idx = 0, cur = null, hp = 0, t0 = 0, done = false;
  const updHp = () => $('.ehp i', box).style.width = (hp / list[idx].hp * 100) + '%';
  function next() {
    if (idx >= list.length) { done = true; later(() => { closeOverlay(); onDone(); }, 500); return; }
    const e = list[idx]; meet(e.id);
    field.innerHTML = '';
    cur = art(e.id, 420, 420, 'target'); field.appendChild(cur);
    cur.addEventListener('pointerdown', ev => { ev.stopPropagation(); shoot(true); });
    hp = e.hp; $('.rg-name', box).textContent = MON[e.id].name; updHp();
    t0 = performance.now(); Snd.whisper();
  }
  field.addEventListener('pointerdown', () => shoot(false));
  function shoot(onTarget) {
    if (done) return;
    Snd.shot(); box.classList.remove('muzzle'); void box.offsetWidth; box.classList.add('muzzle');
    if (!onTarget || !cur) return;
    hp--; updHp();
    cur.classList.remove('hitfx'); void cur.offsetWidth; cur.classList.add('hitfx');
    t0 = Math.min(performance.now(), t0 + list[idx].speed * 0.12);
    if (hp <= 0) { const dead = cur; cur = null; dead.classList.add('vanish'); Snd.vanish(); idx++; later(next, 900); }
  }
  function loop(now) {
    if (ep !== epoch || done) return;
    if (cur) {
      const e = list[idx], p = Math.max(0, (now - t0) / e.speed);
      const ghost = e.id === 'shinshutsu';
      const x = 50 + Math.sin(now / (ghost ? 260 : 650)) * (ghost ? 30 : 14);
      cur.style.left = x + '%';
      cur.style.transform = `translate(-50%,-50%) scale(${0.35 + p * 1.05})`;
      cur.style.opacity = ghost && Math.sin(now / 280) < -0.2 ? 0.08 : 1;
      if (p >= 1) {
        Snd.scream(); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
        if (hurt(18)) return;
        t0 = now;
      }
    }
    requestAnimationFrame(loop);
  }
  next(); requestAnimationFrame(loop);
}

/* ================= RPG 戰鬥 ================= */
function battle(cfg) {
  clearAll(); closeOverlay();
  const ep = epoch; meet(cfg.id); Snd.mood('battle');
  (cfg.minions || []).forEach(meet);
  main.innerHTML = '';
  const b = { hp: cfg.hp, max: cfg.hp, turn: 0, guard: false, busy: false, ghosts: 0 };
  const wrap = document.createElement('div'); wrap.className = 'battle';
  wrap.innerHTML = `<div class="b-name">${cfg.name}</div><div class="b-stage"><div class="b-minions"></div></div>
    <div class="bar ebar"><i></i></div><div class="b-log"></div><div class="b-cmds"></div>`;
  main.appendChild(wrap);
  const stage = $('.b-stage', wrap), logEl = $('.b-log', wrap), cmdEl = $('.b-cmds', wrap), minEl = $('.b-minions', wrap);
  const enemyC = art(cfg.id, 340, 340, 'b-enemy'); stage.prepend(enemyC);
  const log = (t, cls = '') => { const p = document.createElement('p'); p.className = cls; p.innerHTML = t; logEl.appendChild(p); logEl.scrollTop = logEl.scrollHeight; };
  const refreshMinions = () => {
    minEl.innerHTML = '';
    (cfg.minions || []).forEach(m => minEl.appendChild(art(m, 90, 90, 'minion')));
    if (b.ghosts) meet('eyeball');
    for (let i = 0; i < b.ghosts; i++) minEl.appendChild(art('eyeball', 80, 80, 'minion ghost'));
  };
  const updBar = () => $('.ebar i', wrap).style.width = Math.max(0, b.hp / b.max * 100) + '%';
  const cmds = [['atk', '攻擊'], ['def', '防禦'], ['tal', '御札'], ...(cfg.extra || []), ['run', '逃跑']];
  const drawCmds = () => {
    cmdEl.innerHTML = '';
    cmds.forEach(([k, label]) => {
      const bt = document.createElement('button'); bt.className = 'btn';
      bt.textContent = k === 'tal' ? `御札（${S.talisman}）` : label;
      bt.disabled = b.busy; bt.onclick = () => act(k); cmdEl.appendChild(bt);
    });
  };
  const anim = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  refreshMinions(); updBar(); drawCmds();
  (cfg.intro || [`${cfg.name} 出現了！`]).forEach(t => log(t, 'enemy'));

  function act(k) {
    if (b.busy) return;
    b.busy = true; b.guard = false; drawCmds();
    if (k === 'atk') {
      let dmg, verb;
      if (S.sword) { dmg = rnd(26, 34); verb = '你揮下魔法劍'; Snd.sword(); }
      else if (S.gun) { dmg = rnd(13, 18); verb = '你扣下扳機'; Snd.shot(); }
      else { dmg = rnd(6, 10); verb = '你揮拳'; Snd.hit(); }
      if (cfg.swordOnly && !S.sword) { log(`${verb}……攻擊完全無效！需要能斬斷神明的武器。`); dmg = 0; }
      else if (b.dizzy && Math.random() < 0.5) { log(`${verb}……但視線模糊，打偏了！`); dmg = 0; }
      else { log(`${verb}，造成 <b>${dmg}</b> 點傷害！`, 'you'); anim(enemyC, 'hitfx'); }
      b.dizzy = false; b.hp -= dmg;
    } else if (k === 'def') {
      b.guard = true; log('你擺出防禦姿勢，屏住呼吸……', 'you');
    } else if (k === 'tal') {
      if (S.talisman <= 0) { log('已經沒有御札了！'); b.busy = false; drawCmds(); return; }
      S.talisman--; heal(35); log('你點燃御札，溫暖的光包圍了你。（HP +35）', 'good');
      if (b.ghosts) { b.ghosts = 0; refreshMinions(); log('御札的光芒驅散了周圍的鬼魂！', 'good'); }
    } else if (k === 'run') {
      if (cfg.noRun) log('身後的門消失了……逃不掉！');
      else { log('你轉身逃走了……'); later(() => go(cfg.runTo || 'map'), 800); return; }
    } else if (cfg.extraFn) {
      cfg.extraFn(k, b, log);
    }
    updBar();
    if (b.hp <= 0) { win(); return; }
    later(enemyTurn, 850);
  }
  function enemyTurn() {
    b.turn++;
    const r = cfg.ai(b) || {};
    refreshMinions(); updBar();
    log(r.text, 'enemy');
    let dmg = r.dmg || 0, minor = r.minor || 0;
    if (b.ghosts) { minor += b.ghosts * 4; log(`纏在身邊的鬼魂撕咬著你。`, 'enemy'); }
    if (b.guard) {
      if (r.jump && dmg) { log('你看準時機擋下了這一擊！', 'good'); dmg = 0; Snd.ok(); }
      else dmg = Math.round(dmg * 0.4);
      minor = Math.round(minor * 0.4);
    }
    const total = dmg + minor;
    if (total > 0) {
      anim(enemyC, 'lunge');
      log(`你受到 <b>${total}</b> 點傷害。`);
      if (hurt(total)) return;
    }
    b.busy = false; drawCmds();
  }
  function win() {
    b.busy = true; drawCmds();
    Snd.vanish(); enemyC.classList.add('vanish');
    $$('.minion', minEl).forEach(m => m.classList.add('vanish'));
    log(cfg.winText || `${cfg.name} 消散了。`, 'good');
    later(() => {
      cmdEl.innerHTML = '';
      const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = '繼續';
      bt.onclick = () => { Snd.blip(); cfg.onWin(); }; cmdEl.appendChild(bt);
    }, 1200);
  }
  return ep;
}

/* ================= 頁面系統 ================= */
const PAGES = {};
const FILE2ID = {};
function page(id, o) { PAGES[id] = o; FILE2ID[o.file.toLowerCase()] = id; }
function go(id) { if (decodeURIComponent(location.hash.slice(1)) === id) render(); else location.hash = id; }
const entered = () => !!S.flags.entered;

function render() {
  clearAll(); closeOverlay();
  let id = decodeURIComponent(location.hash.slice(1)) || 'index';
  let p = PAGES[id];
  if (!p) p = PAGES['404'];
  else if (p.need && !p.need()) {
    toast(p.needMsg || '這裡似乎還進不去……');
    id = p.fallback || 'map'; p = PAGES[id];
    history.replaceState(null, '', '#' + id);
  }
  document.body.className = 'theme-' + p.theme;
  $('#url').value = 'http://www.geocities.jp/lomando/' + (PAGES[id] ? p.file : id);
  $('#wintitle').textContent = p.title + ' - Microsoft Internet Explorer';
  document.title = p.title;
  Snd.mood(p.mood || 'dark');
  main.innerHTML = '';
  p.render(main, id);
  renderHud();
  window.scrollTo(0, 0);
}

function renderHud() {
  const hud = $('#hud');
  if (!document.body.className.match(/theme-(dark|shrine|battle)/) || !entered()) { hud.style.display = 'none'; return; }
  hud.style.display = '';
  const codes = [1, 2, 3, 4].map(n => `<span class="code ${S.codes[n] ? 'got' : ''}">${S.codes[n] ? CODES[n] : '???'}</span>`).join('');
  hud.innerHTML = `<div class="hp"><span>HP</span><div class="bar"><i style="width:${S.hp / S.maxhp * 100}%"></i></div><b>${S.hp}</b></div>
    <div class="codes">CODE ${codes}</div>
    <div class="items">${S.gun ? '<span>【手槍】</span>' : ''}${S.sword ? '<span class="sw">【魔法劍】</span>' : ''}<span>【御札×${S.talisman}】</span></div>`;
}

const backLink = (to = 'map', label = '← 返回園內地圖') => `<p class="back"><a data-go="${to}">${label}</a></p>`;

/* ---------- 首頁 ---------- */
const TILECOL = ['#f07a8a', '#9a7ad8', '#6ab86a', '#e8b040', '#5aa0e0', '#e86ab0', '#8a8a8a', '#f09050', '#d0507a', '#60b8b0'];
page('index', {
  file: 'index.html', title: 'ふぁんしーあいらんど', theme: 'cute', mood: 'cute',
  render(m) {
    m.innerHTML = `<div class="geo">
      <marquee scrollamount="5">☆★ ようこそ！ふぁんしーあいらんどへ♪ 夏休みはみんなで遊びに来てね！ ★☆ 室内型テーマパーク 2009年8月14日 グランドオープン！ ☆★ マジックショー毎日開催中！ ★☆</marquee>
      <div class="tiles">${'ふぁんしーあいらんど'.split('').map((ch, i) => `<span style="--c:${TILECOL[i]}">${ch}</span>`).join('')}</div>
      <div class="sub">～ 室内型テーマパーク・ファンシーアイランド 公式ホームページ ～</div>
      <div class="index-row">
        <div class="mimi-box" id="mimiBox"><div class="mimi-say">いらっしゃいませ～♪<br>ミミだよ！</div></div>
        <div class="news"><h3>♪ おしらせ ♪</h3><ul>
          <li><b>2009.08.14</b> グランドオープン！マスコットの<span class="pink">ミミちゃん</span>がお出迎え♪</li>
          <li><b>2009.08.20</b> 話題の<span class="pink">マジシャン</span>が来園！毎日ショーを開催します☆</li>
          <li class="bad"><b>2009.08.28</b> 【お詫び】8月27日、ご来園のお客様17名が原因不明の体調不良により救急搬送されました。原因は関係機関が調査中です。</li>
          <li><b>2009.09.01</b> 9月14日に営業を再開する予定です。ご迷惑をおかけして申し訳ございません。</li>
          <li class="faded"><b>2010.04.04</b> <span class="glitch">た す け て</span></li>
        </ul></div>
      </div>
      <div class="menu">
        <a class="pbtn big" data-go="entrance">★ 入園する ★</a>
        <a class="pbtn" data-go="hint">ヒント動画</a>
        <a class="pbtn" data-go="gallery">ギャラリー（畫廊）</a>
        <a class="pbtn" data-go="bbs">けいじばん</a>
      </div>
      <div class="ad" data-go="job">
        <div class="ad-tag">PR</div>
        <div class="ad-main"><b>そうだ、転職しよう。</b><br><small>今の仕事が合わないのは、天職へ転職するためのきっかけかもしれません。</small></div>
        <div class="ad-btn">くわしくは<br>コチラ ▶</div>
      </div>
      <div class="counter">あなたは <span class="digits">000017</span> 人目のお客様です</div>
      <hr class="rainbow">
      <div class="foot">Since 2009.08.14 ／ Produced by Nohito ／ リンクフリー<br>
        Best viewed with Internet Explorer 6.0 / 800×600 ／ <a id="reset">セーブデータ消去</a></div>
    </div>`;
    const mb = $('#mimiBox');
    const mc = art('mimi', 300, 300, 'mimi'); mb.prepend(mc); meet('mimi');
    let clicks = 0;
    mc.onclick = () => {
      clicks++; Snd.blip();
      if (clicks === 7) {
        const g = art('doll', 300, 300, 'mimi'); mb.replaceChild(g, mc); Snd.whisper();
        $('.mimi-say', mb).innerHTML = '<span class="red">ミミのなかには<br>だれも いないよ</span>';
        setTimeout(() => { if (g.parentNode) { mb.replaceChild(mc, g); $('.mimi-say', mb).innerHTML = 'いらっしゃいませ～♪<br>ミミだよ！'; } }, 450);
        clicks = 0;
      }
    };
    $('#reset').onclick = () => choose('要刪除所有存檔嗎？（圖鑑紀錄也會消失）', [['刪除', () => { resetSave(); toast('存檔已刪除'); render(); }], ['取消']]);
  }
});

/* ---------- 留言板 ---------- */
page('bbs', {
  file: 'bbs.html', title: 'ふぁんしーあいらんど けいじばん', theme: 'cute', mood: 'cute',
  render(m) {
    const posts = [
      ['ゆうこ', '2009/08/15', '昨日行ってきました！ミミちゃんかわいかった～♪'],
      ['たかし', '2009/08/16', '入園パスワードって何？チケットに「開園日を入れてね」って書いてあったけど'],
      ['管理人', '2009/08/16', '＞たかし様 開園日（8月14日）の4桁でございます♪'],
      ['みさき', '2009/08/22', 'マジシャンのショーすごかった！でもあの人、ずっと同じ顔で笑ってて少し怖かった…'],
      ['匿名', '2009/08/28', 'ニュース見た？17人搬送ってマジ？'],
      ['匿名', '2009/09/15', '再開しないじゃん'],
      ['YUKIHITO', '2010/03/16', 'にんぎょうを もやしました'],
      ['匿名', '2012/07/07', 'chaos.html って何？誰か知ってる？'],
      ['匿名', '2013/10/31', '肝試しに行った友達が帰ってこない。トイレの一番奥の個室だけは開けるなって言ってたのに'],
      ['ヨリシロ', '----/--/--', '<span class="red">あそびに きてね</span>'],
    ];
    m.innerHTML = `<div class="geo"><h2 class="bbs-title">☆ けいじばん ☆</h2>
      ${posts.map(([n, d, t], i) => `<div class="post"><div class="ph">${posts.length - i}. <b>${n}</b> <small>${d}</small></div><div class="pb">${t}</div></div>`).join('')}
      <div class="post-form"><input placeholder="なまえ" disabled><textarea placeholder="書き込みは停止中です" disabled></textarea></div>
      <p class="back"><a data-go="index">← トップへもどる</a></p></div>`;
  }
});

/* ---------- 偽廣告 / 404 ---------- */
function lady404Page(m, isAd) {
  m.innerHTML = isAd
    ? `<div class="ad-page"><div class="ad-eyes"></div><div class="ad-banner"><b>そうだ、転職しよう。</b><br>今の仕事が合わないのは……</div><p class="ad-txt">ページを読み込んでいます……</p></div>`
    : `<div class="nf"><h1>Not Found</h1><p>The requested URL ${$('#url').value.replace('http://www.geocities.jp', '')} was not found on this server.</p><hr><address>Apache/1.3.41 Server at www.geocities.jp Port 80</address></div>`;
  const lady = art('lady404', 360, 360, 'lady-peek');
  later(() => { m.appendChild(lady); Snd.whisper(); }, isAd ? 1800 : 3500);
  const scare = () => jumpscare('lady404', { ms: 1100 }, () => {
    m.innerHTML = `<div class="nf dark"><h1>404</h1><p>あなたは ここに いては いけない。</p><p class="small">你不該來這裡的。</p><p class="back"><a data-go="index">← トップへ</a></p></div>`;
  });
  lady.onclick = scare;
  later(scare, isAd ? 6000 : 9000);
}
page('job', { file: 'pr_tenshoku.html', title: '転職するなら', theme: 'plain', mood: 'none', render: m => lady404Page(m, true) });
page('404', { file: '404.html', title: '404 Not Found', theme: 'plain', mood: 'none', render: m => lady404Page(m, false) });

page('chaos', {
  file: 'chaos.html', title: 'chaoschaoschaoschaoschaos', theme: 'void', mood: 'dark',
  render(m) {
    meet('heart');
    m.innerHTML = `<div class="chaos"><div class="chaos-txt">${'chaos'.repeat(60)}</div></div>`;
    const c = art('heart', 420, 420, 'beat'); $('.chaos', m).prepend(c);
    c.onclick = () => { Snd.hit(); toast('ドクン'); };
    every(() => Snd.blip(), 900);
  }
});

/* ---------- 入口 ---------- */
page('entrance', {
  file: 'entrance.html', title: 'ゲート', theme: 'gate', mood: 'cute',
  render(m) {
    if (entered()) {
      m.innerHTML = `<div class="gatebox"><h2>ENTRANCE</h2><p>大門敞開著。裡面傳來遙遠的音樂盒聲。</p><a class="btn" data-go="map">進入園區</a>${backLink('index', '← トップへもどる')}</div>`;
      return;
    }
    let val = '', wrong = 0;
    m.innerHTML = `<div class="gatebox"><h2>★ ENTRANCE ★</h2>
      <p>入園パスワードを入力してください（4ケタ）</p>
      <div class="pin">----</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>
      <p class="small">※ パスワードは「ゆうえんちのたんじょうび」です♪</p>
      ${backLink('index', '← トップへもどる')}</div>`;
    const pin = $('.pin', m);
    $$('[data-k]', m).forEach(b => b.onclick = () => {
      const k = b.dataset.k; Snd.blip();
      if (k === 'C') val = '';
      else if (k === 'OK') {
        if (val === '0814') return enter();
        Snd.error(); wrong++; pin.classList.remove('shake'); void pin.offsetWidth; pin.classList.add('shake'); val = '';
        if (wrong === 3) jumpscare('petit', { ms: 700 }, () => toast('……開園日。開園日を入れて。'));
      } else if (val.length < 4) val += k;
      pin.textContent = (val + '----').slice(0, 4);
    });
    function enter() {
      S.flags.entered = true; save(); Snd.mood('none'); Snd.bell();
      document.body.classList.add('glitch-all');
      later(() => {
        document.body.classList.remove('glitch-all');
        say(['ゲートがゆっくりと開いた……', '可愛的音樂盒聲突然中斷了。', '空氣裡瀰漫著鐵鏽與腐爛棉花糖的味道。<br>海報上的咪咪，眼睛像是被誰用指甲刮掉了。', '你是「訪客」。<br>你來這裡，是為了尋找傳說中的秘密場所——「畫廊」。'], () => go('map'));
      }, 1400);
    }
  }
});

/* ---------- 園內地圖 ---------- */
const SPOTS = [
  ['toilet', 'トイレ', '洗手間', () => S.gun ? '已取得手槍' : ''],
  ['office', '管理事務所', '經理辦公室', () => S.flags.diaryDone ? '已讀完日記' : ''],
  ['ningyo', '人形の館', '人偶館', () => S.codes[1] ? 'CODE 1 ✓' : ''],
  ['obake', 'おばけやしき', '鬼屋', () => S.codes[2] ? 'CODE 2 ✓' : (S.gun ? '' : '需要武器')],
  ['mogurataki', 'もぐらたき劇場', 'Mogurataki 舞台', () => S.codes[3] ? 'CODE 3 ✓' : ''],
  ['meikyu', 'めいきゅう館', '迷宮館', () => S.codes[4] ? 'CODE 4 ✓' : ''],
  ['gate', '鳥居', 'Ujinoma 入口', () => S.cleared ? '已淨化' : (Object.keys(S.codes).length >= 4 ? '可以解鎖' : '封印中')],
  ['hint', 'ヒント動画', '幽靈少年的提示', () => ''],
];
page('map', {
  file: 'map.html', title: '園内マップ', theme: 'dark', mood: 'dark', need: entered, fallback: 'entrance', needMsg: '請先從入口入園。',
  render(m) {
    m.innerHTML = `<div class="wrap"><h1 class="ttl">ふぁんしーあいらんど <small>園内マップ</small></h1>
      <p class="lead">${S.cleared ? '樂園已經安靜下來了。只剩下灰塵與寂靜。' : '可愛的招牌下，每一條路都通往不同的恐怖。<br>收集四組代碼，解開通往 <b>Ujinoma.html</b> 的大門。'}</p>
      <div class="spots">${SPOTS.map(([id, jp, zh, st]) => { const s = st(); return `<div class="spot ${s.includes('✓') || s === '已淨化' ? 'done' : ''}" data-go="${id}"><div class="jp">${jp}</div><div class="zh">${zh}</div><div class="st">${s}</div></div>`; }).join('')}</div>
      ${S.cleared ? '<p class="center"><a class="btn" data-go="ending">再看一次結局</a> <a class="btn" data-go="gallery">畫廊</a></p>' : ''}
      ${backLink('index', '← トップページ')}</div>`;
    ambientPeek();
  }
});
function ambientPeek() {
  later(() => {
    if (OV.className || S.cleared) return ambientPeek();
    const id = pick(['ellis', 'shinshutsu', 'eyeball', 'nini', 'tamoru']);
    const c = art(id, 180, 180, 'peek');
    const side = rnd(0, 3);
    c.style.left = side === 0 ? '-60px' : side === 1 ? 'calc(100% - 120px)' : rnd(10, 80) + '%';
    c.style.top = side === 2 ? '-60px' : side === 3 ? 'calc(100% - 120px)' : rnd(20, 70) + '%';
    document.body.appendChild(c); Snd.whisper();
    setTimeout(() => c.remove(), 380);
    ambientPeek();
  }, rnd(9000, 20000));
}

/* ---------- 洗手間 ---------- */
page('toilet', {
  file: 'toilet.html', title: 'トイレ', theme: 'dark', mood: 'dark', need: entered, fallback: 'entrance',
  render(m) {
    m.innerHTML = `<div class="wrap"><h1 class="ttl">トイレ <small>洗手間</small></h1>
      <p class="lead">少數保留下來的樂園遺跡之一。日光燈閃爍著，三扇隔間門緊閉。</p>
      <div class="stalls">
        <div class="stall" data-s="1"><span class="no">1</span><i></i></div>
        <div class="stall" data-s="2"><span class="no">2</span><i></i></div>
        <div class="stall s3" data-s="3"><span class="no">3</span><span class="scratch">あけるな</span><i></i></div>
      </div>
      <div class="mirror" id="mirror">鏡</div>
      ${backLink()}</div>`;
    $$('.stall', m).forEach(st => st.onclick = () => stall(+st.dataset.s));
    $('#mirror').onclick = () => {
      if (!S.flags.mirror) { S.flags.mirror = 1; save(); jumpscare('shinshutsu', { ms: 600 }, () => say('……鏡子裡，你的背後什麼也沒有。<br>應該是這樣才對。')); }
      else say('骯髒的鏡子。你盡量不去看它。');
    };
    function stall(n) {
      Snd.blip();
      if (n === 1) {
        if (!S.flags.hanged) {
          S.flags.hanged = 1; save();
          jumpscare('hanged', { dmg: 10 }, () => say(['一個女人吊在天花板上，輕輕地搖晃著。', '你回過神時，她已經消失了。<br>地上留著一張<b>御札</b>。【御札 +1】'], () => { S.talisman++; save(); renderHud(); }));
        } else say('只剩下一條斷掉的繩子，還在輕輕晃動。');
      } else if (n === 2) {
        if (!S.gun) say(['水箱上放著一把老舊的手槍。', '彈匣是滿的。……為什麼遊樂園的洗手間裡會有這種東西？', '【獲得：手槍】<br>現在可以進入鬼屋與那些傢伙戰鬥了。'], () => { S.gun = true; save(); renderHud(); Snd.ok(); });
        else say('空蕩蕩的隔間。牆上用紅筆寫著「つぎは あなた」。');
      } else {
        choose('門上用指甲刻著：「あけるな」（不要打開）。<br>門縫底下滲出了紅色的光。<br><br>……要打開嗎？', [
          ['打開', () => { meet('mandlake'); gameOver('你看見了「Mandlake」。<br>沒有人能在看見它之後活下來。', 'mandlake'); }],
          ['不要', () => toast('你從門前退開了。門後傳來低沉的「お知らせ」。')],
        ]);
      }
    }
  }
});

/* ---------- 經理辦公室 ---------- */
const DIARY = [
  ['2009年8月14日', '終於開園了。我夢寐以求的室內主題樂園——「幻想島」。<br>咪咪的布偶裝很受孩子們歡迎。我的夢想實現了。'],
  ['2009年8月20日', '雇了一位魔術師。他自稱「ピエヤマ（皮耶山）」。<br>表演確實精彩，但他的笑容好像是黏在臉上的。'],
  ['2009年8月27日', '十七名遊客出現不明症狀，被緊急送往醫院。<br>我向所有人道歉了。到底發生了什麼事？'],
  ['2009年9月14日', '原本預定今天重新開園。<br>……沒能開成。魔術師不見了，但園內總覺得有人在。'],
  ['2009年12月2日', '死にたい。<br>又夢見自己被吊在摩天輪上。夢裡的我在笑。'],
  ['2010年1月31日', '整理倉庫時找到了祖父留給我的人偶。<br>祖父說過它有「特別的力量」。……它剛剛好像跟我說話了。'],
  ['2010年2月18日', '人偶每天晚上都在說話。<br>它說要我「一起去」。去哪裡？我好不舒服。'],
  ['2010年3月15日', '我在神社把人偶燒掉了。<br>為了不忘記，我把<b>這一天的日期</b>刻在了人偶館的機關上。<br>……這樣就結束了吧。'],
  ['2010年4月4日', '<span class="blood">ゆるさない　ゆるさない　ゆるさない　ゆるさない<br>ゆるさない　ゆるさない　ゆるさない　ゆるさない<br>ゆるさない　ゆるさない　ゆるさない</span>'],
];
page('office', {
  file: 'office.html', title: '管理事務所', theme: 'dark', mood: 'dark', need: entered, fallback: 'entrance',
  render(m) {
    m.innerHTML = `<div class="wrap"><h1 class="ttl">管理事務所 <small>經理辦公室</small></h1>
      <p class="lead">文件散落一地。牆上的月曆停在 2010 年 4 月。</p>
      <div class="objs">
        <div class="obj" id="oDiary"><b>日記</b><small>經理的舊日記</small></div>
        <div class="obj" id="oDrawer"><b>抽屜</b><small>${S.flags.drawer ? '空的' : '上鎖了？'}</small></div>
        <div class="obj" id="oPhoto"><b>照片</b><small>員工合照</small></div>
        <div class="obj" id="oPoster"><b>海報</b><small>咪咪的宣傳海報</small></div>
        <div class="obj" id="oPhone"><b>電話</b><small>聽筒沒掛好</small></div>
      </div>${backLink()}</div>`;
    $('#oDiary').onclick = openDiary;
    $('#oDrawer').onclick = () => {
      if (S.flags.drawer) return say('抽屜是空的。');
      S.flags.drawer = 1; S.talisman += 2; save(); renderHud(); Snd.ok();
      say('抽屜沒有上鎖。裡面有兩張神社的<b>御札</b>。【御札 +2】<br><small>（戰鬥中使用可以回復 HP）</small>', () => render());
    };
    $('#oPhoto').onclick = () => say(['員工合照。中間站著一位穿白襯衫的男人——經理幸人。', '……仔細一看，他的襯衫上滿是紅黑色的污漬。照片裡只有他沒有頭。'], null, { pic: 'yukihito' });
    $('#oPoster').onclick = () => say('「ミミちゃんと あそぼう！」<br>海報背面用鉛筆寫著：「ミミのなかには だれも いない」', null, { pic: 'mimi' });
    $('#oPhone').onclick = () => { Snd.whisper(); say('你把聽筒貼近耳朵。<br>……沙沙的雜音中，有個小孩在唱歌：<br>「<i>ひだり、みぎ、みぎ……</i>」<br>然後斷線了。'); };
  }
});
function openDiary() {
  let i = 0;
  const box = overlay('diary');
  const draw = () => {
    box.innerHTML = `<div class="dpage ${i === DIARY.length - 1 ? 'last' : ''}"><div class="ddate">${DIARY[i][0]}</div><div class="dtext">${DIARY[i][1]}</div><div class="dnum">${i + 1} / ${DIARY.length}</div></div>
      <div class="choices"><button class="btn" id="dPrev" ${i ? '' : 'disabled'}>◀ 上一頁</button><button class="btn" id="dClose">闔上</button><button class="btn" id="dNext" ${i < DIARY.length - 1 ? '' : 'disabled'}>下一頁 ▶</button></div>`;
    $('#dPrev').onclick = () => { Snd.blip(); i--; draw(); };
    $('#dNext').onclick = () => { Snd.blip(); i++; draw(); };
    $('#dClose').onclick = () => { Snd.blip(); closeOverlay(); };
    meet('yukihito');
    if (i === DIARY.length - 1 && !S.flags.diaryDone) {
      S.flags.diaryDone = 1; save();
      later(() => jumpscare('doll', { dmg: 10 }, () => say(['……一個燒焦的人偶坐在你的腳邊。', '它慢慢地抬起頭，然後消失了。', '<small>（日記中提到的「那一天」——也許和人偶館的機關有關。）</small>'], () => render())), 1300);
    }
  };
  draw();
}

/* ---------- 人偶館（Tamoru） ---------- */
page('ningyo', {
  file: 'ningyo.html', title: '人形の館', theme: 'dark', mood: 'dark', need: entered, fallback: 'entrance',
  render(m) {
    if (S.codes[1]) {
      m.innerHTML = `<div class="wrap"><h1 class="ttl">人形の館 <small>人偶館</small></h1><p class="lead">崩落的人偶堆積如山。Tamoru 再也沒有出現。</p>${backLink()}</div>`;
      return;
    }
    m.innerHTML = `<div class="wrap"><h1 class="ttl">人形の館 <small>人偶館</small></h1>
      <p class="lead">牆邊排滿了數百具人偶。房間中央，一個<b>沒有鼻子</b>的女人正看著你。</p>
      <div class="ningyo">
        <div class="tamoru-zone"><div class="tamoru-wrap" id="tw"></div><button class="btn" id="atkT">攻擊 Tamoru</button></div>
        <div class="panel">
          <div class="will" id="will">人形作家の遺書</div>
          <div class="btn6">${[1, 2, 3, 4, 5, 6].map(n => `<button data-b="${n}"></button>`).join('')}</div>
        </div>
      </div>${backLink()}</div>`;
    const tw = $('#tw'); tw.appendChild(art('tamoru', 260, 260, 'tamoru')); meet('tamoru');
    let near = 0, seq = [];
    const setNear = () => tw.style.transform = `scale(${1 + near * 0.18}) translateX(${near * 12}%)`;
    every(() => {
      if (OV.className) return;
      near++; setNear(); Snd.whisper();
      if (near >= 4) { near = 0; setNear(); jumpscare('tamoru', { dmg: 15 }); }
    }, 6500);
    $('#atkT').onclick = () => {
      (S.gun ? Snd.shot : Snd.hit)();
      say(['攻擊直接穿過了她的身體……毫無作用。', 'Tamoru 把臉湊近了你。（HP -5）'], () => hurt(5));
    };
    $('#will').onclick = () => say(['「人形作家の遺書」', '『我把最後的人偶封印在這個房間。<br>她沒有鼻子——我還來不及完成她。』', '『她不會死。若她醒來，就按下<b>那一天</b>，讓天花板上的人偶們埋葬她。』', '『按鈕：上排由左至右為一、二、三，下排為四、五、六。』']);
    const ANS = [3, 1, 5];
    $$('[data-b]', m).forEach(b => b.onclick = () => {
      const n = +b.dataset.b; Snd.blip(); b.classList.add('on'); seq.push(n);
      if (seq[seq.length - 1] !== ANS[seq.length - 1]) {
        Snd.error(); seq = []; $$('[data-b]', m).forEach(x => x.classList.remove('on'));
        near = Math.min(3, near + 1); setNear();
        jumpscare('tamoru', { dmg: 12, ms: 700 }, () => toast('順序錯了。Tamoru 越來越近……'));
        return;
      }
      if (seq.length === ANS.length) {
        Snd.ok(); document.body.classList.add('quake');
        later(() => {
          document.body.classList.remove('quake'); Snd.vanish();
          say(['喀噠。', '天花板的人偶架整個崩落——數百具人偶如雨般砸下，將 Tamoru 埋在底下。', '人偶堆裡，有一張沾滿灰塵的紙條。'], () => getCode(1));
        }, 1300);
      }
    });
  }
});

/* ---------- 鬼屋（射擊） ---------- */
page('obake', {
  file: 'obakeyashiki.html', title: 'おばけやしき', theme: 'dark', mood: 'dark', need: entered, fallback: 'entrance',
  render(m) {
    if (S.codes[2]) { m.innerHTML = `<div class="wrap"><h1 class="ttl">おばけやしき <small>鬼屋</small></h1><p class="lead">彈殼散落一地。這裡已經安靜了。</p>${backLink()}</div>`; return; }
    if (!S.gun) {
      m.innerHTML = `<div class="wrap"><h1 class="ttl">おばけやしき <small>鬼屋</small></h1><p class="lead">黑暗深處傳來許多腳步聲。<br>赤手空拳進去等於送死……先去找能用的<b>武器</b>吧。</p>${backLink()}</div>`;
      later(() => { Snd.whisper(); toast('……おいで……'); }, 2000);
      return;
    }
    m.innerHTML = `<div class="wrap"><h1 class="ttl">おばけやしき <small>鬼屋</small></h1>
      <p class="lead">你握緊手槍。走廊盡頭，有什麼東西正慢慢朝你走來。<br><small>敵人逼近到眼前之前把她們擊倒。</small></p>
      <p class="center"><button class="btn big" id="goIn">進入鬼屋</button></p>${backLink()}</div>`;
    $('#goIn').onclick = () => shooting([
      { id: 'tomato', hp: 5, speed: 6500 },
      { id: 'jker', hp: 6, speed: 5800 },
      { id: 'shinshutsu', hp: 6, speed: 5600 },
      { id: 'grandpa', hp: 8, speed: 5200 },
    ], () => say(['最後一個身影倒下了。', '黑暗祖父的手裡緊握著一張紙條。'], () => getCode(2)));
  }
});

/* ---------- Mogurataki 舞台 ---------- */
page('mogurataki', {
  file: 'mogurataki.html', title: 'もぐらたき劇場', theme: 'dark', mood: 'dark', need: entered, fallback: 'entrance',
  render(m) {
    if (S.codes[3]) { m.innerHTML = `<div class="wrap"><h1 class="ttl">もぐらたき劇場 <small>Mogurataki 舞台</small></h1><p class="lead">舞台上只剩下一隻和服的袖子。</p>${backLink()}</div>`; return; }
    if (!S.flags.petit) {
      m.innerHTML = `<div class="wrap"><h1 class="ttl">もぐらたき劇場 <small>Mogurataki 舞台</small></h1>
        <p class="lead">劇場入口被一個<b>老人般的東西</b>堵住了。它正低聲呢喃著什麼……<br>腳邊開始冒出奇怪的東西。<br><small>不快點打倒它，那些東西會越來越多。</small></p>
        <div class="center" id="pp"></div>
        <p class="center"><button class="btn big" id="fight">驅散 Petit</button></p>${backLink()}</div>`;
      $('#pp').appendChild(art('petit', 220, 220, 'idle')); meet('petit');
      every(() => Snd.whisper(), 2500);
      $('#fight').onclick = () => dispel('petit', { hits: 9, time: 13000, size: 170, spawn: 'petit', dmg: 15, title: '打倒 Petit！（點掉繁殖出來的東西也可以減輕阻礙）' },
        () => { S.flags.petit = 1; save(); say('Petit 發出一聲細微的嘆息，化成了灰。', () => render()); },
        () => render());
      return;
    }
    m.innerHTML = `<div class="wrap"><h1 class="ttl">もぐらたき劇場 <small>Mogurataki 舞台</small></h1>
      <p class="lead">布幕緩緩拉開。聚光燈下站著一個穿和服的洋娃娃。<br>觀眾席上坐滿了看不見臉的觀眾。</p>
      <div class="center" id="pp"></div>
      <p class="center"><button class="btn big" id="fight">走上舞台</button></p>${backLink()}</div>`;
    $('#pp').appendChild(art('ichimatsuko_s', 200, 260, 'idle'));
    $('#fight').onclick = () => battle({
      id: 'ichimatsuko_s', name: 'Ichimatsuko（小）', hp: 60, runTo: 'mogurataki',
      intro: ['Ichimatsuko（小）向你行了一個禮。', '觀眾席響起了不存在的掌聲。'],
      ai(b) {
        if (b.stare) { b.stare = false; return { text: 'Ichimatsuko 的頭髮像觸手一樣纏住你！', dmg: rnd(16, 20) }; }
        const r = Math.random();
        if (r < 0.25) { b.stare = true; return { text: 'Ichimatsuko 一動不動地盯著你……（似乎在蓄力）' }; }
        if (r < 0.4 && b.hp < b.max) { b.hp = Math.min(b.max, b.hp + 8); return { text: 'Ichimatsuko 咯咯地笑，裂開的臉頰合了起來。（回復 8）' }; }
        return { text: 'Ichimatsuko 揮動和服的長袖抽打你！', dmg: rnd(7, 11) };
      },
      winText: 'Ichimatsuko（小）的身體碎成了陶片。',
      onWin() { go('mogurataki'); later(() => say('陶片之中藏著一張捲起來的紙條。', () => getCode(3)), 300); },
    });
  }
});

/* ---------- 迷宮館 ---------- */
const MAZE = ['L', 'R', 'R', 'C'];
page('meikyu', {
  file: 'meikyu.html', title: 'めいきゅう館', theme: 'dark', mood: 'dark', need: entered, fallback: 'entrance',
  render(m) {
    if (S.codes[4]) { m.innerHTML = `<div class="wrap"><h1 class="ttl">めいきゅう館 <small>迷宮館</small></h1><p class="lead">迷宮的牆壁已經不再移動。</p>${backLink()}</div>`; return; }
    const step = S.flags.maze || 0;
    m.innerHTML = `<div class="wrap"><h1 class="ttl">めいきゅう館 <small>迷宮館</small></h1>
      <p class="lead">第 <b>${step + 1}</b> 個房間。<br>${['三扇一模一樣的門。牆上寫著「正しい道はひとつだけ」。', '牆紙上布滿了手印。', '地板上有拖行的血跡，往每扇門延伸。', '你聽見最深處有女人在哼歌。'][step]}</p>
      <div class="doors">${[['L', '左'], ['C', '中'], ['R', '右']].map(([k, l]) => `<div class="door" data-d="${k}"><span>${l}</span></div>`).join('')}</div>
      ${backLink()}</div>`;
    $$('.door', m).forEach(d => d.onclick = () => {
      Snd.blip();
      if (d.dataset.d === MAZE[step]) {
        S.flags.maze = step + 1; save();
        if (S.flags.maze >= MAZE.length) return ellisRoom();
        document.body.classList.add('fadeout'); later(() => { document.body.classList.remove('fadeout'); render(); }, 500);
      } else wrongDoor();
    });
    function back() { S.flags.maze = 0; save(); say('……回過神來，你又站在迷宮的入口。', () => render()); }
    function wrongDoor() {
      const ev = pick(['karasu', 'nini', 'kageboshi']);
      if (ev === 'karasu') say('門後的黑暗中，一顆長髮的女人頭顱俯衝過來！', () => dispel('karasu', { hits: 4, time: 3800, size: 170, dmg: 15, title: '快打倒「鴉」！' }, back, back));
      else if (ev === 'nini') jumpscare('nini', { dmg: 15, ms: 1000 }, back);
      else say('影子在牆上蠕動，開始在你眼前製造出奇怪的東西……', () => dispel('kageboshi', { hits: 6, time: 10000, size: 160, spawn: 'clutter', dmg: 15, title: '打倒 Kageboshi！' }, back, back));
    }
    function ellisRoom() {
      S.flags.maze = 0; save();
      say(['最後一扇門後，是一個純白的房間。', '一個黑長直髮的女人背對著你站在中央。', '她轉過頭來。'], () =>
        dispel('ellis', { hits: 7, time: 9000, size: 190, dmg: 20, title: '消滅 Ellis！' },
          () => say('Ellis 的頭髮散落一地，裡面纏著一張紙條。', () => getCode(4)),
          () => render()));
    }
  }
});

/* ---------- 提示影片（文章神） ---------- */
const HINTS = [
  ['こんにちは！ぼくが ヒントを おしえるよ♪', '你好！我來給你提示♪'],
  ['にゅうえんパスワードは、ゆうえんちが うまれた日。', '入園密碼是樂園誕生的日子。'],
  ['トイレの まんなかの こしつに、いいものが あるよ。', '洗手間中間的隔間裡有好東西喔。'],
  ['でも、いちばん おくの とびらは ぜったい あけちゃ ダメ。', '但是最裡面那扇門絕對不能打開。'],
  ['Tamoru は たおせない。へやの しかけを つかってね。', 'Tamoru 是打不倒的。要用房間的機關。'],
  ['けいえいしゃの にっきに「その日」が かいてあるよ。', '經理的日記裡寫著「那一天」。'],
  ['Petit は ほうっておくと どんどん ふえるよ。いそいでね。', 'Petit 放著不管會越來越多，要快點喔。'],
  ['めいきゅうは……ひだり、みぎ、みぎ、まんなか♪', '迷宮是……左、右、右、中間♪'],
  ['にんぎょうが しゃがんだら……つぎは ぼうぎょ！', '人偶蹲下來的話……下一回合要防禦！'],
  ['ピエヤマさまが いきを すったら、それも ぼうぎょ。', '皮耶山神吸氣的時候，也要防禦。'],
  ['ピエヤマさまには ふつうの こうげきは きかないよ。', '普通的攻擊對皮耶山神無效喔。'],
  ['さいごの コードは、この サイトを つくった ひとの なまえ。', '最後的代碼，是做這個網站的人的名字。'],
  ['じゃあね～♪', '掰掰～♪'],
];
page('hint', {
  file: 'hint_movie.html', title: 'ヒント動画', theme: 'video', mood: 'none',
  render(m) {
    m.innerHTML = `<div class="player"><div class="screen" id="scr"><div class="play" id="play">▶</div><div class="sub" id="sub"></div></div>
      <div class="controls"><span id="tc">00:00</span><div class="seek"><i id="seek"></i></div><span>${String(HINTS.length * 4 / 60 | 0).padStart(2, '0')}:${String(HINTS.length * 4 % 60).padStart(2, '0')}</span></div>
      <p class="vt">【ヒント動画】ゆうれいくんの ダンス講座 ＆ 攻略ヒント</p>
      ${backLink(entered() ? 'map' : 'index', '← もどる')}</div>`;
    const boy = art('ghostboy', 360, 480, 'boy'); $('#scr').prepend(boy);
    $('#play').onclick = () => {
      meet('ghostboy'); $('#play').remove(); boy.classList.add('dance');
      let i = 0, sec = 0;
      const show = () => { const [jp, zh] = HINTS[i % HINTS.length]; $('#sub').innerHTML = `${jp}<br><small>${zh}</small>`; };
      show();
      every(() => {
        sec++;
        $('#tc').textContent = `${String(sec / 60 | 0).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
        $('#seek').style.width = (sec / (HINTS.length * 4) * 100 % 100) + '%';
        if (sec % 4 === 0) { i++; show(); }
        if (sec % 2 === 0) Snd.blip();
      }, 1000);
    };
  }
});

/* ---------- 鳥居（Ujinoma 入口） ---------- */
page('gate', {
  file: 'torii.html', title: '鳥居', theme: 'shrine', mood: 'shrine', need: entered, fallback: 'entrance',
  render(m) {
    const n = Object.keys(S.codes).length;
    m.innerHTML = `<div class="wrap"><h1 class="ttl">鳥居 <small>通往 Ujinoma.html</small></h1>
      <div class="torii"><i class="t1"></i><i class="t2"></i><i class="p1"></i><i class="p2"></i></div>
      <p class="lead">${S.cleared ? '鳥居的另一側只剩下燒焦的神社。' : S.flags.gate ? '大門已經敞開。邪惡的氣息從深處湧出。' : n < 4 ? `鳥居被看不見的力量封住了。<br>需要四組代碼。（目前 ${n} / 4）` : '四組代碼在你的口袋裡微微發燙。<br>把它們<b>依照編號順序</b>連起來輸入吧。'}</p>
      <div class="center" id="gf"></div>${backLink()}</div>`;
    const gf = $('#gf');
    if (S.cleared) gf.innerHTML = `<a class="btn" data-go="ending">結局</a>`;
    else if (S.flags.gate) gf.innerHTML = `<a class="btn big" data-go="ujinoma">進入 Ujinoma</a>`;
    else if (n >= 4) {
      gf.innerHTML = `<input id="gp" class="codein" maxlength="20" placeholder="CODE1+CODE2+CODE3+CODE4"><button class="btn" id="gok">解鎖</button>`;
      const tryIt = () => {
        if ($('#gp').value.trim().toUpperCase().replace(/[^A-Z]/g, '') === GATE_PASS) {
          S.flags.gate = 1; save(); Snd.bell(); document.body.classList.add('quake');
          later(() => { document.body.classList.remove('quake'); say(['F A N C Y　I S L A N D', '鳥居的封印碎裂了。', '一條長長的石階，延伸向正在向樂園散播邪惡的神社。'], () => go('ujinoma')); }, 1200);
        } else { Snd.error(); toast('什麼也沒發生。'); }
      };
      $('#gok').onclick = tryIt; $('#gp').onkeydown = e => { if (e.key === 'Enter') tryIt(); };
    }
  }
});

/* ---------- Ujinoma 神社 ---------- */
page('ujinoma', {
  file: 'Ujinoma.html', title: 'Ujinoma', theme: 'shrine', mood: 'shrine', need: () => entered() && S.flags.gate, fallback: 'gate', needMsg: '鳥居被封印著。',
  render(m) {
    const st = S.flags.shrine || 0;
    if (st >= 3) return go('ending');
    const names = ['Eyedaddy', 'Ichimatsuko', 'Pieyama God'];
    m.innerHTML = `<div class="wrap"><h1 class="ttl">Ujinoma <small>氏の間</small></h1>
      <p class="lead">${['石階的盡頭是一座漆黑的神社。正殿的迴廊裡，有無數隻眼睛在眨動。', '迴廊安靜了下來。更深處傳來童謠和木屐的聲音。', '最深處的本殿。紅白相間的帷幕後，有人在笑。'][st]}</p>
      <div class="seals">${names.map((nm, i) => `<div class="seal ${i < st ? 'broken' : i === st ? 'cur' : ''}">${i < st ? '破' : '封'}<small>${nm}</small></div>`).join('')}</div>
      <p class="center"><button class="btn" id="pray">參拜（回復 HP）</button> <button class="btn big" id="adv">前進</button></p>
      ${backLink('map', '← 暫時返回樂園')}</div>`;
    if (!S.flags.shrineGift) {
      S.flags.shrineGift = 1; S.talisman += 3; S.hp = S.maxhp; save(); renderHud();
      later(() => say(['參道旁的手水舍裡，水依然清澈。', '你洗了手，身體的傷痛消失了。【HP 全滿】', '賽錢箱上放著幾張<b>御札</b>。【御札 +3】']), 300);
    }
    $('#pray').onclick = () => {
      if (S.flags['pray' + st]) return say('神明沒有回應。（每個階段只能參拜一次）');
      S.flags['pray' + st] = 1; save(); Snd.bell(); heal(40); say('你雙手合十。微弱的暖意流進身體。（HP +40）');
    };
    $('#adv').onclick = () => [fightEyedaddy, fightIchimatsu, fightPieyama][st]();
  }
});
function fightEyedaddy() {
  say(['天花板上垂下八隻長滿硬毛的腳。', '一張布滿眼睛的臉，倒吊著出現在你面前。'], () => battle({
    id: 'eyedaddy', name: 'Eyedaddy', hp: 130, runTo: 'ujinoma',
    intro: ['Eyedaddy 的所有眼睛同時轉向了你！'],
    ai(b) {
      if (b.turn % 4 === 0) { b.dizzy = true; return { text: '所有的眼睛同時睜開了……你感到一陣暈眩。（下次攻擊容易打偏）', dmg: 8 }; }
      if (b.turn % 3 === 0) return { text: 'Eyedaddy 從嘴裡吐出黏稠的絲線！', dmg: 14 };
      return { text: '八條腿同時刺了過來！', dmg: rnd(10, 15) };
    },
    winText: 'Eyedaddy 的眼睛一顆接一顆地閉上了。',
    onWin() {
      S.sword = true; S.flags.shrine = 1; save(); Snd.sword();
      go('ujinoma'); later(() => say(['Eyedaddy 的殘骸中，插著一把散發微光的劍。', '【獲得：魔法劍】<br>據說這把劍能斬斷神明。'], null), 200);
    },
  }));
}
function fightIchimatsu() {
  say(['紅色和服的市松人偶站在走廊中央。', '她的腳邊爬滿了光禿禿的嬰兒人偶——Mk-2。'], () => battle({
    id: 'ichimatsu', name: '市松人偶', hp: 90, runTo: 'ujinoma', minions: ['mk2', 'mk2', 'mk2'],
    extra: [['mk2', '攻擊 Mk-2']],
    extraFn(k, b, log) { Snd.hit(); log('攻擊穿過了 Mk-2 的身體……毫無作用。它們只聽市松人偶的。'); },
    intro: ['市松人偶歪著頭。Mk-2 們發出咯咯的笑聲。'],
    ai(b) {
      const minor = 6, mk = '（Mk-2 們抓住了你的腳踝）';
      const c = b.turn % 3;
      if (c === 1) return { text: '市松人偶蹲低了身體，膝蓋發出喀喀聲……' + mk, minor };
      if (c === 2) return { text: '市松人偶高高躍起，從天而降！' + mk, dmg: 32, jump: true, minor };
      return { text: '市松人偶用指甲抓向你！' + mk, dmg: rnd(8, 12), minor };
    },
    winText: '市松人偶倒下的瞬間，Mk-2 們也跟著化為灰燼。',
    onWin() {
      say(['……但是，人偶的和服裡有什麼東西在蠕動。', '「ねえ……もっと あそぼ？」'], () => battle({
        id: 'ichimatsuko', name: 'Ichimatsuko', hp: 140, runTo: 'ujinoma',
        intro: ['Ichimatsuko 撕開了人偶的外皮，露出真正的樣子！'],
        ai(b) {
          const c = b.turn % 4;
          if (c === 2) return { text: 'Ichimatsuko 蹲了下去，嘴角裂到耳根……' };
          if (c === 3) return { text: 'Ichimatsuko 猛然撲向你的喉嚨！', dmg: 38, jump: true };
          if (Math.random() < 0.4) { b.hp = Math.min(b.max, b.hp + 10); return { text: 'Ichimatsuko 唱起詛咒的童謠。（她回復了 10，你的頭好痛）', dmg: 9 }; }
          return { text: '伸長的手臂掐住了你的脖子！', dmg: rnd(12, 16) };
        },
        winText: 'Ichimatsuko 發出孩子般的哭聲，碎裂成無數陶片。',
        onWin() { S.flags.shrine = 2; save(); go('ujinoma'); },
      }));
    },
  }));
}
function fightPieyama() {
  say(['帷幕自己拉開了。', '一個塗著小丑妝的巨大男人坐在本殿中央，伸出長長的舌頭。', '「ようこそ、ふぁんしーあいらんどへ。<br>マジックショーの　はじまり　はじまり～」', '——皮耶山神。這座樂園真正的主人。'], () => battle({
    id: 'pieyama', name: '皮耶山神（Pieyama God）', hp: 240, swordOnly: true, noRun: true,
    intro: ['皮耶山神張開雙手，整座神社都在搖晃！'],
    ai(b) {
      if (b.charge) { b.charge = false; return { text: '皮耶山神發出震耳欲聾的「神之笑聲」！', dmg: 42, jump: true }; }
      if (b.turn % 4 === 1) { b.ghosts = Math.min(4, b.ghosts + 2); return { text: '「さあ、マジックの時間だよ」<br>皮耶山神從袖子裡變出了鬼魂！（用御札可以驅散）' }; }
      if (b.hp < b.max / 2 && Math.random() < 0.4) { b.charge = true; return { text: '皮耶山神深深吸了一口氣，臉膨脹得像氣球一樣……' }; }
      return { text: '長長的舌頭像鞭子一樣甩了過來！', dmg: rnd(14, 18) };
    },
    winText: '魔法劍貫穿了皮耶山神的胸口！',
    onWin() { S.cleared = true; S.flags.shrine = 3; save(); go('ending'); },
  }));
}

/* ---------- 結局 ---------- */
page('ending', {
  file: 'ending.html', title: 'ふぁんしーあいらんど', theme: 'ending', mood: 'none', need: () => S.cleared, fallback: 'map',
  render(m) {
    m.innerHTML = `<div class="ending"><div id="ruins"></div><div class="roll" id="roll"></div></div>`;
    $('#ruins').appendChild(art('ruins', 800, 450, 'ruins'));
    const lines = [
      '皮耶山神發出最後的笑聲，然後像舊電視的畫面一樣，一點一點地剝落、消失了。',
      '被囚禁的鬼魂們一個接一個地離開了。',
      'Ellis、Tamoru、市松人偶、Petit……',
      '還有，穿著白襯衫的經理——幸人。他朝你輕輕地點了點頭。',
      '樂園的燈光全部熄滅了。',
      '留在你面前的，只是一座生鏽、長滿雜草的廢棄室內遊樂場。',
      '<b>── ふぁんしーあいらんど　閉園 ──</b>',
      '<br>Planning / Graphics / Program<br><b>Nohito</b>',
      'Special Thanks<br>所有來訪的「訪客」',
      '<br>你終於可以前往「畫廊」了。<br>在畫廊輸入<b>最終代碼</b>，就能看到你在樂園裡遇見的所有角色。',
    ];
    const roll = $('#roll');
    lines.forEach((t, i) => later(() => { const p = document.createElement('p'); p.innerHTML = t; roll.appendChild(p); }, 600 + i * 1800));
    later(() => {
      roll.insertAdjacentHTML('beforeend', `<p class="center"><a class="btn" data-go="gallery">前往畫廊</a> <a class="btn" data-go="map">返回地圖</a></p>`);
    }, 600 + lines.length * 1800);
    Snd.bell();
  }
});

/* ---------- 畫廊（圖鑑） ---------- */
page('gallery', {
  file: 'gallery.html', title: 'ギャラリー', theme: 'dark', mood: 'dark',
  render(m) {
    if (!S.flags.galleryOpen) {
      m.innerHTML = `<div class="wrap"><h1 class="ttl">ギャラリー <small>畫廊</small></h1>
        <p class="lead">一扇厚重的門。門上有一個輸入框。<br>「最終コードを入力してください」</p>
        <p class="center"><input id="fc" class="codein" maxlength="12" placeholder="FINAL CODE"><button class="btn" id="fok">確定</button></p>
        <p class="small center">${S.cleared ? '提示：做這個網站的人的名字。' : '……只有消滅了樂園真正主人的人，才知道這個代碼。'}</p>
        ${backLink(entered() ? 'map' : 'index', '← もどる')}</div>`;
      const tryIt = () => {
        if ($('#fc').value.trim().toUpperCase() === FINAL_CODE) { S.flags.galleryOpen = 1; save(); Snd.bell(); render(); }
        else { Snd.error(); toast('門沒有反應。'); }
      };
      $('#fok').onclick = tryIt; $('#fc').onkeydown = e => { if (e.key === 'Enter') tryIt(); };
      return;
    }
    const got = ORDER.filter(id => S.seen[id]).length;
    m.innerHTML = `<div class="wrap"><h1 class="ttl">ギャラリー <small>畫廊・角色圖鑑</small></h1>
      <p class="lead">遇見的角色：<b>${got}</b> / ${ORDER.length}</p>
      <div class="gal"></div>${backLink(entered() ? 'map' : 'index', '← もどる')}</div>`;
    const gal = $('.gal', m);
    ORDER.forEach((id, i) => {
      const cell = document.createElement('div'); cell.className = 'gcell';
      if (S.seen[id]) {
        cell.appendChild(art(id, 160, 160));
        cell.insertAdjacentHTML('beforeend', `<div class="gname">No.${String(i + 1).padStart(2, '0')} ${MON[id].name}</div>`);
        cell.onclick = () => { Snd.blip(); say(`<b>${MON[id].name}</b><br><br>${MON[id].desc}`, null, { pic: id }); };
      } else {
        cell.classList.add('locked');
        cell.innerHTML = `<div class="q">？</div><div class="gname">No.${String(i + 1).padStart(2, '0')} ？？？</div>`;
      }
      gal.appendChild(cell);
    });
  }
});

/* ================= 啟動 ================= */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (a) { e.preventDefault(); Snd.blip(); go(a.dataset.go); }
});
document.addEventListener('pointerdown', () => Snd.init());
window.addEventListener('hashchange', render);

function navigateUrl() {
  let v = $('#url').value.trim();
  const file = v.split(/[\/#?]/).filter(Boolean).pop() || 'index.html';
  const id = FILE2ID[file.toLowerCase()] || file;
  go(id);
}
$('#url').addEventListener('keydown', e => { if (e.key === 'Enter') navigateUrl(); });
$('#goBtn').onclick = navigateUrl;
$('#backBtn').onclick = () => history.back();
$('#reloadBtn').onclick = () => render();
$('#muteBtn').onclick = () => { const mu = Snd.toggle(); $('#muteBtn').textContent = mu ? '♪×' : '♪'; };

(function start() {
  const box = overlay('warn');
  box.innerHTML = `<h1>⚠ 注意 ⚠</h1>
    <p>本遊戲為《Lomando.com（ふぁんしーあいらんど / Fancy Island）》的同人致敬作品。</p>
    <p>內容包含<b>恐怖、血腥描寫</b>，以及<b>突然驚嚇（Jump Scare）與尖叫音效</b>。<br>心臟不好、或對此類內容敏感的人請不要遊玩。</p>
    <p class="small">建議開啟聲音・全螢幕遊玩。進度會自動儲存在瀏覽器中。</p>
    <button class="btn big" id="agree">我了解，進入網站</button>`;
  $('#agree').onclick = () => { Snd.init(); closeOverlay(); render(); };
  document.body.className = 'theme-cute';
})();
