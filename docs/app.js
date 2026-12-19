'use strict';
/* ---------- content ---------- */
const V = (id, title, kind, dur, portrait = false) => ({ id, title, kind, dur, portrait,
  src: `media/${id}.mp4`, poster: `media/${id}.jpg` });

const FEATURES = [
  { key: 'pyramid', title: '搭积木 · 金字塔', sub: '图纸驱动的多形状积木搭建',
    points: ['图纸编辑器拖拽设计结构，预设 5-4-3-2-1 五层金字塔', 'RGB 六色识别 / 多视角六种形状识别 / 等间距行列取料',
      'MuJoCo 整轮试算取料顺序与连续逆解，净空预检后再执行', 'RS485 自适应夹爪开度，按方块宽度和邻块净空规划'],
    videos: [V('pyramid_phone', '彩色积木搭建 · 现场', 'phone', 90, true), V('pyramid_phone2', '金字塔搭建 · 现场', 'phone', 70, true),
      V('pyramid_screen', '搭积木 · 工作台界面', 'screen', 102)] },
  { key: 'stack', title: '叠高挑战', sub: '视觉自动取料，逐层叠塔',
    points: ['腕部相机清点桌面方块，选一块留作底座', '统一识别：一次规划整轮路线；分次识别：每层回观察位重新定位',
      '深度矫正测量顶高，示教夹取 P 高 + 放置余量', '收尾自动将 RS485 夹爪恢复全开'],
    videos: [V('stack_phone', '叠高挑战 · 现场', 'phone', 114, true), V('stack_screen', '叠高挑战 · 工作台界面', 'screen', 65)] },
  { key: 'pick', title: '分类抓取', sub: 'YOLO26 / YOLOE / SAM 3 识别 + 深度高度矫正',
    points: ['自训练模型识别瓶子、薯片袋、纸团等桌面杂物', 'SAM 3 文字提示分割：输入英文类别即可抓取',
      '分割质心 + 短轴确定夹取方向，深度矫正抓取高度', '按类别顺序连续夹取并分类放置'],
    videos: [V('pick_phone', '分类抓取 · 现场', 'phone', 102), V('pick_screen', '实时识别 · 工作台界面', 'screen', 120)] },
  { key: 'toilet', title: '模拟清洁 · 马桶圈', sub: '识别外轮廓，生成刷擦覆盖路线',
    points: ['按识别外轮廓与实测圈宽生成弓字 / 环形刷擦路线', '自动搜索、测深并夹取刷子与毛巾，用后放回原位',
      '蓝色目标、黄 / 绿计划与已走轨迹实时显示覆盖率', '路线模板复用，小幅偏移只需重解关键点'],
    videos: [V('toilet_phone', '马桶圈清洁 · 现场', 'phone', 80), V('toilet_screen', '清洁路线 · 工作台界面', 'screen', 75)] },
  { key: 'counter', title: '模拟清洁 · 台面擦拭', sub: '只擦识别到的水渍',
    points: ['分割模型定位台面水渍区域', '工具工作面由分割与定位高度估计', '支持 ACT 模仿学习策略推理与 RTC 平滑衔接'],
    videos: [V('counter_phone', '台面擦拭 · 现场', 'phone', 27), V('counter_screen', '水渍识别 · 工作台界面', 'screen', 53)] },
  { key: 'tea', title: '沏茶', sub: '四点示教的倒水流程',
    points: ['安全点 → 夹取 → 抬起 → 倒水 → 抬起 → 原位放下 → 安全点', '经过抬起点使用关节连续过渡',
      '倒水停留时间可调，支持 IO 与 RS485 夹爪', '可由语音“小诺，帮我沏杯茶”启动'],
    videos: [V('tea_phone', '沏茶 · 现场', 'phone', 27, true)] },
  { key: 'gamepad', title: '手柄遥操作', sub: '2.4 GHz 手柄 · 绕 P 点 / 综合 P 控制',
    points: ['基座 XYZ 平移、法兰转姿、J1～J6 关节点动', '综合 P 控制：平移与转姿同时合成，ServoP 30 ms 周期',
      'LT / RT 开合夹爪，回中自动停稳确认', '手柄遥操作完成积木叠放'],
    videos: [V('gamepad_phone', '手柄叠积木 · 现场', 'phone', 171, true), V('gamepad_screen', '手柄控制 · 工作台界面', 'screen', 171)] },
  { key: 'interact', title: '交互与语音', sub: '“小诺”语音助手 · 问好 / 道别 / 跳舞',
    points: ['点头问好、摆手道别，舞步库编排与循环', 'Qwen Omni 实时语音：问答、功能介绍、语音启停任务',
      '仿真试播与实机播放使用同一顺序和速度', '运行中可随时说“小诺，停止任务”'],
    videos: [V('interact_phone', '交互动作 · 现场', 'phone', 149, true), V('interact_screen', '交互与语音 · 工作台界面', 'screen', 149)] },
];

const MORE = [
  ['🎥', '示教数据采集', '双相机同步录制、回看裁剪，导出 LeRobot v3 数据集，用于 π0.5 训练。'],
  ['🧠', 'ACT 策略推理', '清洁任务模仿学习策略，支持仿真预演、真机推理与 RTC 段间平滑衔接。'],
  ['🏷️', '模型训练', '多视角自动采图、视频抽帧、YOLOE / SAM 3 预标注、Labelme 复检，微调 YOLO26。'],
  ['📐', '标定工具', 'TCP 抓取中心、手眼标定、相机内参标定，结果独立保存可追溯。'],
  ['✋', '拖拽示教', '软件按钮或末端实体按键进入拖拽，停稳后记录点位。'],
  ['🧊', 'MuJoCo 三维姿态', '按实时关节反馈显示机械臂、夹爪与相机，标出抓取中心 P 与工具轴。'],
  ['🐳', 'Docker 封装', 'GUI 与视觉两套环境打包为同一镜像，数据目录外挂，便于迁移。'],
  ['🛑', '安全机制', '核对现场许可、反馈过期即撤销、关节跳变拦截、Esc 全局停止。'],
];

const ALL_VIDEOS = FEATURES.flatMap(f => f.videos.map(v => ({ ...v, feature: f })));
const fmt = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const kindTag = k => `<span class="tag tag-${k}">${k === 'phone' ? '现场实拍' : '软件界面'}</span>`;

/* ---------- hero stats ---------- */
$('statFeatures').textContent = FEATURES.length;
$('statVideos').textContent = ALL_VIDEOS.length;
$('statMinutes').textContent = Math.round(ALL_VIDEOS.reduce((a, v) => a + v.dur, 0) / 60);

/* ---------- feature sections ---------- */
const stageVideos = [];
FEATURES.forEach(f => {
  const sec = el('div', 'feature'); sec.id = `f-${f.key}`;
  const stage = el('div', 'stage');
  const tag = el('div', 'tag-wrap');
  const video = el('video'); video.controls = true; video.preload = 'none'; video.playsInline = true; video.muted = true;
  stage.append(tag, video);
  const side = el('div', 'f-side', `<h3>${f.title}</h3><p class="sub">${f.sub}</p><ul>${f.points.map(p => `<li>${p}</li>`).join('')}</ul>`);
  const clips = el('div', 'clips');
  const select = (v, btn, play) => {
    clips.querySelectorAll('.clip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    video.poster = v.poster; video.src = v.src;
    tag.innerHTML = `<span class="tag tag-${v.kind}" style="position:absolute;left:12px;top:12px;z-index:2">${v.kind === 'phone' ? '现场实拍' : '软件界面'}</span>`;
    if (play) video.play().catch(() => {});
  };
  f.videos.forEach((v, i) => {
    const btn = el('button', 'clip', `<img src="${v.poster}" alt="" loading="lazy"><div><div class="ct">${v.title}</div><div class="cd">${v.kind === 'phone' ? '现场实拍' : '软件界面'} · ${fmt(v.dur)}</div></div>`);
    btn.onclick = () => select(v, btn, true);
    clips.append(btn);
    if (i === 0) select(v, btn, false);
  });
  side.append(clips);
  sec.append(stage, side);
  $('featureList').append(sec);
  stageVideos.push(video);
});

// autoplay (muted) the feature in view, pause the others; respect a manual pause
const autoPause = v => { v.dataset.autoPause = '1'; v.pause(); };
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    const v = e.target;
    if (e.intersectionRatio > .6) { if (v.paused && !v.dataset.userPaused && $('modal').hidden) v.play().catch(() => {}); }
    else if (!v.paused) autoPause(v);
  });
}, { threshold: [0, .6, 1] });
stageVideos.forEach(v => {
  io.observe(v);
  v.addEventListener('pause', () => { if (v.dataset.autoPause) delete v.dataset.autoPause; else if (!v.ended) v.dataset.userPaused = '1'; });
  v.addEventListener('play', () => { delete v.dataset.userPaused; stageVideos.forEach(o => o !== v && !o.paused && autoPause(o)); });
});

/* ---------- gallery ---------- */
const filters = [['all', '全部'], ['phone', '现场实拍'], ['screen', '软件界面']];
let filter = 'all';
function renderGallery() {
  const grid = $('galleryGrid'); grid.innerHTML = '';
  ALL_VIDEOS.filter(v => filter === 'all' || v.kind === filter).forEach(v => {
    const tile = el('div', 'tile');
    tile.innerHTML = `<div class="thumb ${v.portrait ? 'portrait' : ''}">
        ${v.portrait ? `<img class="bgblur" src="${v.poster}" alt="">` : ''}
        <img src="${v.poster}" alt="${v.title}" loading="lazy">
        ${kindTag(v.kind)}<span class="dur">${fmt(v.dur)}</span><span class="play"></span></div>
      <div class="meta"><b>${v.title}</b><span>${v.feature.title}</span></div>`;
    const thumb = tile.querySelector('.thumb');
    let pv = null, timer = null;
    tile.onmouseenter = () => { timer = setTimeout(() => {
      pv = el('video'); pv.src = v.src; pv.muted = true; pv.loop = true; pv.playsInline = true; pv.currentTime = Math.min(10, v.dur / 3);
      thumb.insertBefore(pv, thumb.querySelector('.tag')); pv.play().catch(() => {}); }, 350); };
    tile.onmouseleave = () => { clearTimeout(timer); if (pv) { pv.pause(); pv.removeAttribute('src'); pv.load(); pv.remove(); pv = null; } };
    tile.onclick = () => openModal(v);
    grid.append(tile);
  });
}
filters.forEach(([k, label]) => {
  const b = el('button', k === filter ? 'active' : '', label);
  b.onclick = () => { filter = k; $('filters').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); renderGallery(); };
  $('filters').append(b);
});
renderGallery();

/* ---------- modal ---------- */
function openModal(v) {
  stageVideos.forEach(s => !s.paused && autoPause(s));
  $('modalVideo').src = v.src; $('modalVideo').poster = v.poster;
  $('modalTitle').textContent = v.title; $('modalDesc').textContent = `${v.feature.title} · ${v.feature.sub}`;
  $('modal').hidden = false; $('modalVideo').play().catch(() => {});
}
function closeModal() { const m = $('modalVideo'); m.pause(); m.removeAttribute('src'); m.load(); $('modal').hidden = true; }
$('modalClose').onclick = closeModal;
$('modal').onclick = e => { if (e.target === $('modal')) closeModal(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) closeModal(); });

/* ---------- more ---------- */
MORE.forEach(([ic, t, d]) => $('moreGrid').append(el('div', 'more', `<div class="ic">${ic}</div><h4>${t}</h4><p>${d}</p>`)));

/* ---------- live status ---------- */
const COLORS = ['#39d0a0', '#4aa8ff', '#f2b84b', '#f0566a', '#b58cff', '#7fdcf0'];
const history = []; // {t, joints}
const HISTORY_S = 60;
const jointBox = $('joints'), poseBox = $('pose');
for (let i = 0; i < 6; i++) jointBox.append(el('div', 'joint', `<div class="jh"><span>J${i + 1}</span><span>°</span></div><div class="jv" id="j${i}">–</div><div class="bar"><i id="jb${i}" style="background:${COLORS[i]}"></i></div>`));
['X', 'Y', 'Z', 'Rx', 'Ry', 'Rz'].forEach((n, i) => poseBox.append(el('div', '', `<label>${n}${i < 3 ? ' mm' : ' °'}</label><b id="p${i}">–</b>`)));
$('legend').innerHTML = COLORS.map((c, i) => `<span style="--c:${c}">J${i + 1}</span>`).join('');
const bits = (box, value, n = 8) => { box.innerHTML = ''; for (let i = 0; i < n; i++) box.append(el('i', value != null && (value >> i) & 1 ? 'on' : '', i + 1)); };
bits($('diBits'), null); bits($('doBits'), null);

function setPill(node, cls, text) { node.className = `pill ${cls}`; node.querySelector('span').textContent = text; }
function setText(id, t) { $(id).textContent = t; }

function renderRobot(r) {
  setText('robotHost', r.host ? `${r.host}:30004` : '已禁用');
  let hint = '';
  if (!r.enabled_monitor) { setPill($('robotPill'), 'pill-off', '未启用'); hint = '服务器以 --robot-host none 启动，未读取机械臂反馈。'; }
  else if (r.fresh) {
    if (r.error) setPill($('robotPill'), 'pill-bad', '报警');
    else if ([7, 8, 6].includes(r.mode)) setPill($('robotPill'), 'pill-ok', r.mode_text);
    else setPill($('robotPill'), r.enabled ? 'pill-ok' : 'pill-warn', r.enabled ? '在线' : '在线 · 未使能');
  } else if (r.connected) { setPill($('robotPill'), 'pill-warn', '反馈超时'); }
  else { setPill($('robotPill'), 'pill-off', '未连接'); hint = `控制柜不可达，3 秒后自动重试。${r.last_error ? '（' + r.last_error + '）' : ''}`; }
  if (r.mode != null) {
    setText('robotMode', r.mode_text); setText('robotEnabled', r.enabled ? '是' : '否');
    setText('robotError', r.error ? '有报警' : '无'); $('robotError').style.color = r.error ? 'var(--bad)' : '';
    setText('robotLoad', `${r.load_kg} kg`); setText('robotRate', r.fresh ? `${r.rate_hz} Hz` : `${r.age_s}s 前`);
    r.joints.forEach((v, i) => {
      setText(`j${i}`, v.toFixed(2));
      const pct = Math.max(-1, Math.min(1, v / 360)) * 50;
      const b = $(`jb${i}`); b.style.left = pct < 0 ? `${50 + pct}%` : '50%'; b.style.width = `${Math.abs(pct)}%`;
    });
    r.pose.forEach((v, i) => setText(`p${i}`, v.toFixed(1)));
    bits($('diBits'), r.digital_inputs); bits($('doBits'), r.digital_outputs);
    if (!r.fresh && !hint) hint = '显示的是最后一次收到的反馈。';
  } else if (!hint && r.enabled_monitor) hint = '正在等待首个反馈报文…';
  $('robotHint').textContent = hint;
  // top pill mirrors robot state
  const top = $('topPill');
  top.className = $('robotPill').className; top.querySelector('span').textContent = '机械臂 · ' + $('robotPill').querySelector('span').textContent;
  if (r.fresh) { history.push({ t: Date.now() / 1000, j: r.joints }); }
  const cut = Date.now() / 1000 - HISTORY_S; while (history.length && history[0].t < cut) history.shift();
  drawChart();
}

function meter(label, value, pct, extra = '') {
  return `<div class="meter"><label>${label}</label><b>${value}</b>${extra}<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div></div>`;
}
function renderHost(h, gui) {
  const g = (h.gpus || [])[0];
  const loadPct = h.load ? h.load[0] / (h.cpus || 1) * 100 : 0;
  $('meters').innerHTML =
    meter('CPU 负载', h.load ? h.load[0].toFixed(2) : '–', loadPct) +
    meter('内存', h.mem_used_gb != null ? `${h.mem_used_gb}/${h.mem_total_gb} GB` : '–', h.mem_used_gb / h.mem_total_gb * 100) +
    (g ? meter('GPU', `${g.util}% · ${g.temp}°C`, g.util) + meter('显存', `${(g.mem_used / 1024).toFixed(1)}/${(g.mem_total / 1024).toFixed(0)} GB`, g.mem_used / g.mem_total * 100) : '');
  const up = h.uptime_s != null ? `${Math.floor(h.uptime_s / 86400)}天 ${Math.floor(h.uptime_s % 86400 / 3600)}时` : '–';
  $('hostMeta').innerHTML = `<div><label>主机</label><b>${h.hostname}</b></div><div><label>显卡</label><b>${g ? g.name.replace('NVIDIA GeForce ', '') : '–'}</b></div><div><label>运行时长</label><b>${up}</b></div>`;
  if (gui.length) setPill($('guiPill'), 'pill-ok', `工作台运行中 · ${gui.map(p => p.page).join(', ')}`);
  else setPill($('guiPill'), 'pill-off', '工作台未运行');
}

let lastSnap = '';
function renderSnap(s) {
  if (!s) { setText('snapTime', '暂无'); return; }
  setText('snapTime', new Date(s.saved * 1000).toLocaleString('zh-CN', { hour12: false }));
  if (s.has_png && s.name !== lastSnap) { $('snapImg').src = `api/snapshot.png?n=${encodeURIComponent(s.name)}`; lastSnap = s.name; }
  const g = s.gripper ? ` · 夹爪位置 ${s.gripper.position}` : '';
  $('snapMeta').textContent = s.mode_text ? ` 快照时状态：${s.mode_text}${g}` : '';
}

function drawChart() {
  const c = $('jointChart'), dpr = devicePixelRatio || 1;
  const w = c.clientWidth, h = c.clientHeight;
  if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const now = Date.now() / 1000, L = 36, R = 6, T = 8, B = 20;
  let lo = -180, hi = 180;
  if (history.length) { const all = history.flatMap(p => p.j); lo = Math.min(...all); hi = Math.max(...all); const pad = Math.max(5, (hi - lo) * .1); lo -= pad; hi += pad; }
  const x = t => L + (w - L - R) * (1 - (now - t) / HISTORY_S), y = v => T + (h - T - B) * (1 - (v - lo) / (hi - lo));
  ctx.strokeStyle = '#22344f'; ctx.fillStyle = '#8ea0b8'; ctx.font = '11px sans-serif'; ctx.lineWidth = 1;
  for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4, yy = y(v); ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(w - R, yy); ctx.stroke(); ctx.fillText(v.toFixed(0), 2, yy + 4); }
  [60, 45, 30, 15, 0].forEach(s => ctx.fillText(s ? `-${s}s` : '现在', x(now - s) - (s ? 12 : 24), h - 4));
  if (history.length < 2) { ctx.fillStyle = '#8ea0b8'; ctx.font = '14px sans-serif'; ctx.fillText('等待机械臂实时反馈…', w / 2 - 70, h / 2); return; }
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = COLORS[i]; ctx.lineWidth = 1.8; ctx.beginPath();
    history.forEach((p, k) => k ? ctx.lineTo(x(p.t), y(p.j[i])) : ctx.moveTo(x(p.t), y(p.j[i]))); ctx.stroke();
  }
}

let everOnline = false, pollTimer = null;
function showOffline() {
  // static hosting (e.g. GitHub Pages): no status service, keep the page as a pure showcase
  setPill($('topPill'), 'pill-off', '离线展示');
  $('status').classList.add('offline');
  $('offlineNote').hidden = false;
  clearInterval(pollTimer); pollTimer = setInterval(poll, 15000);
}
async function poll() {
  try {
    const r = await fetch('api/status', { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const s = await r.json();
    if (!everOnline) { everOnline = true; $('status').classList.remove('offline'); $('offlineNote').hidden = true; clearInterval(pollTimer); pollTimer = setInterval(poll, 1000); }
    renderRobot(s.robot); renderHost(s.host, s.gui); renderSnap(s.snapshot);
    setText('statusUpdated', ` 更新于 ${new Date(s.server_time * 1000).toLocaleTimeString('zh-CN', { hour12: false })}`);
  } catch (e) {
    if (!everOnline) return showOffline();
    setPill($('topPill'), 'pill-bad', '状态服务不可达');
    setText('statusUpdated', ' 状态服务连接中断，正在重试…');
  }
}
poll(); pollTimer = setInterval(poll, 1000);
addEventListener('resize', drawChart);
