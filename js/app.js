// ============================================
//   脑力农场 - Brain Farm
//   Alzheimer's Training Web App
// ============================================

// ==============================
// CONSTANTS
// ==============================
const GRID_SIZE = 5;
const TOTAL_PLOTS = GRID_SIZE * GRID_SIZE;

const CROPS = {
  carrot: { id:'carrot', name:'胡萝卜', emoji:'🥕', growTime:30, points:10, seedCost:2, xpReward:15 },
  tomato: { id:'tomato', name:'番茄', emoji:'🍅', growTime:45, points:18, seedCost:3, xpReward:25 },
  strawberry:{ id:'strawberry', name:'草莓',emoji:'🍓',growTime:35, points:15, seedCost:3, xpReward:20 },
  corn:    { id:'corn', name:'玉米', emoji:'🌽', growTime:60, points:25, seedCost:5, xpReward:35 },
  watermelon:{id:'watermelon',name:'西瓜',emoji:'🍉',growTime:90,points:40,seedCost:8,xpReward:50},
  sunflower:{id:'sunflower',name:'向日葵',emoji:'🌻',growTime:120,points:60,seedCost:12,xpReward:80}
};

const CROP_LIST = Object.values(CROPS);
const CROP_IDS = Object.keys(CROPS);

// Triple-token shop tiers
const SHOP_ITEMS_TIER1 = [ // 引流款 - 低门槛
  { id:'coupon1', name:'1元话费券', emoji:'🎫', cost:100, desc:'手机话费直充，每天限量' },
  { id:'tissue',  name:'抽纸一包', emoji:'🧻', cost:150, desc:'线下合作超市自提' },
  { id:'egg',     name:'鲜鸡蛋1枚', emoji:'🥚', cost:100, desc:'合作农场直供，新鲜安全' },
];
const SHOP_ITEMS_TIER2 = [ // 利润款 - 中等门槛
  { id:'noodles', name:'品牌挂面', emoji:'🍜', cost:500, desc:'健康粗粮挂面500g' },
  { id:'soysauce',name:'酱油一瓶', emoji:'🫙', cost:500, desc:'零添加酿造酱油' },
  { id:'bag',     name:'环保帆布袋', emoji:'🛍️', cost:400, desc:'定制脑力农场环保袋' },
];
const SHOP_ITEMS_TIER3 = [ // 高价值款 - 长期留存
  { id:'oil',     name:'食用油', emoji:'🫒', cost:2000, desc:'品牌食用油1.8L，每日限量' },
  { id:'bp_meter',name:'血压计', emoji:'🩺', cost:2500, desc:'上臂式电子血压计' },
  { id:'massager',name:'颈椎按摩仪', emoji:'💆', cost:3000, desc:'智能颈椎按摩披肩' },
];
// 健康关怀专区
const SHOP_ITEMS_HEALTH = [
  { id:'consult',   name:'专家问诊券', emoji:'👨‍⚕️', cost:800, desc:'三甲医院专家线上问诊' },
  { id:'screening', name:'认知筛查', emoji:'📋', cost:500, desc:'专业阿尔茨海默症筛查量表' },
];
// Virtual items (zero marginal cost)
const SHOP_ITEMS_VIRTUAL = [
  { id:'shield',    name:'偷菜保护罩', emoji:'🛡️', cost:200, desc:'8小时免偷保护', category:'drops' },
  { id:'fertilizer',name:'速效化肥', emoji:'🧪', cost:150, desc:'立即催熟一种作物', category:'drops' },
  { id:'energy_pot',name:'体力瓶', emoji:'🧋', cost:100, desc:'恢复50点体力', category:'drops' },
  { id:'avatar',    name:'限定头像框', emoji:'🖼️', cost:500, desc:'脑力达人专属头像框', category:'coins' },
];

const SHOP_ITEMS = [...SHOP_ITEMS_TIER1, ...SHOP_ITEMS_TIER2, ...SHOP_ITEMS_TIER3, ...SHOP_ITEMS_HEALTH, ...SHOP_ITEMS_VIRTUAL];const ACHIEVEMENTS = [
  // 🧠 认知健康维度
  { id:'first_training', name:'初见曙光', icon:'🌅', geo:'dawn', cat:'cognitive', title:'🧠 认知健康', desc:'完成首次任意认知训练关卡', check:s=>s.totalTrainings>=1, progress:s=>Math.min(s.totalTrainings,1), max:1, reward:50 },
  { id:'perfect_memory', name:'过目不忘', icon:'🏆', geo:'diamond', cat:'cognitive', title:'🧠 认知健康', desc:'连续3次获得三星评价', check:s=>s.excellentStreak>=3, progress:s=>Math.min(s.excellentStreak||0,3), max:3, reward:100 },
  { id:'eagle_eye', name:'火眼金睛', icon:'🦅', geo:'target', cat:'cognitive', title:'🧠 认知健康', desc:'舒尔特方格单次耗时低于15秒', check:s=>s.schulteFastTime && s.schulteFastTime<=15, reward:100 },
  { id:'evergreen', name:'脑力常青树', icon:'🌲', geo:'tree', cat:'cognitive', title:'🧠 认知健康', desc:'累计完成100次认知训练', check:s=>s.totalTrainings>=100, progress:s=>Math.min(s.totalTrainings,100), max:100, reward:500, certificate:true },
  // 🌾 农场岁月维度
  { id:'pioneer', name:'开荒拓土', icon:'🌾', geo:'plot', cat:'farm', title:'🌾 农场岁月', desc:'解锁第2块农田', check:s=>s.farmPlots>=2, reward:50 },
  { id:'harvest_king', name:'五谷丰登', icon:'👑', geo:'harvest', cat:'farm', title:'🌾 农场岁月', desc:'累计收获1000斤虚拟农作物', check:s=>s.totalHarvests>=1000, progress:s=>Math.min(s.totalHarvests,1000), max:1000, reward:200 },
  { id:'night_farmer', name:'夜半农夫', icon:'🌙', geo:'moon', cat:'farm', title:'🌾 农场岁月', desc:'凌晨0-5点成功偷菜10次', check:s=>s.nightSteals>=10, progress:s=>Math.min(s.nightSteals||0,10), max:10, reward:300 },
  { id:'farm_tycoon', name:'农场大亨', icon:'🏰', geo:'grid', cat:'farm', title:'🌾 农场岁月', desc:'农场等级达到满级', check:s=>s.level>=10, reward:500 },
  // ❤️ 社交互助维度
  { id:'warm_heart', name:'热心肠', icon:'❤️', geo:'hearts', cat:'social', title:'❤️ 社交互助', desc:'累计浇水/除虫50次', check:s=>s.totalWater>=50, progress:s=>Math.min(s.totalWater||0,50), max:50, reward:150 },
  { id:'popular', name:'万人迷', icon:'⭐', geo:'star', cat:'social', title:'❤️ 社交互助', desc:'被访问农场累计100次', check:s=>s.visitedCount>=100, progress:s=>Math.min(s.visitedCount||0,100), max:100, reward:300 },
  { id:'mentor', name:'桃李满天下', icon:'👨‍🏫', geo:'teach', cat:'social', title:'❤️ 社交互助', desc:'成功邀请5位好友加入', check:s=>s.invitesCount>=5, progress:s=>Math.min(s.invitesCount,5), max:5, reward:500 },
  // 💰 商业变现维度
  { id:'treasure_hunter', name:'寻宝猎人', icon:'💎', geo:'crosshair', cat:'commercial', title:'💰 商业变现', desc:'累计观看10次激励视频', check:s=>s.adsWatched>=10, progress:s=>Math.min(s.adsWatched,10), max:10, reward:100 },
  { id:'lucky', name:'锦鲤附体', icon:'🐟', geo:'spiral', cat:'commercial', title:'💰 商业变现', desc:'抽中3次稀有道具', check:s=>s.lotteryWins>=3, progress:s=>Math.min(s.lotteryWins||0,3), max:3, reward:300 },
  { id:'daily_rich', name:'日进斗金', icon:'💰', geo:'chart', cat:'commercial', title:'💰 商业变现', desc:'单日通过广告积分超过100', check:s=>{var d=s.dailyAdPoints||0; return d>=100;}, reward:200 },
];

const BADGES = [
  { id:'first_plant',  name:'初次种植', icon:'🌱', desc:'种下第一颗种子',           check:s=>s.totalPlanted>=1 },
  { id:'first_harvest',name:'初次收获', icon:'🧺', desc:'收获第一颗作物',            check:s=>s.totalHarvests>=1 },
  { id:'memory_rookie',name:'记忆新手', icon:'🧠', desc:'完成一次记忆游戏',          check:s=>s.memoryWins>=1 },
  { id:'attention_rookie',name:'专注新手',icon:'👀',desc:'完成一次专注训练',          check:s=>s.attentionGames>=1 },
  { id:'green_thumb',  name:'绿手指',   icon:'🌿', desc:'解锁全部6种作物',           check:s=>s.cropsUnlocked>=6 },
  { id:'social_b',     name:'社交达人', icon:'🦋', desc:'偷菜累计20次',              check:s=>s.totalSteals>=20 },
  { id:'ad_watcher',   name:'广告观众', icon:'📺', desc:'观看5次广告',              check:s=>s.adsWatched>=5 },
  { id:'big_spender',  name:'大买家',   icon:'💎', desc:'累计消费500积分',           check:s=>s.totalSpent>=500 },
  { id:'memory_master',name:'记忆大师', icon:'🏆', desc:'记忆游戏胜利10次',          check:s=>s.memoryWins>=10 },
  { id:'attention_ace',name:'专注王牌', icon:'🎯', desc:'专注训练单次得分50+',        check:s=>s.attentionHighScore>=50 },
  { id:'level_5',      name:'进阶达人', icon:'⭐', desc:'达到等级5',                 check:s=>s.level>=5 },
  { id:'master_farmer',name:'种植达人', icon:'👨‍🌾',desc:'收获累计100次',             check:s=>s.totalHarvests>=100 },
  { id:'level_10',     name:'农场主',   icon:'👑', desc:'达到等级10',                check:s=>s.level>=10 },
  { id:'math_rookie',  name:'算术新手', icon:'🧮', desc:'完成一次算术训练',          check:s=>s.mathGamesPlayed>=1 },
  { id:'seq_rookie',   name:'序列新手', icon:'🎯', desc:'序列记忆达到5级',          check:s=>s.sequenceHighScore>=5 },
  { id:'brain_20',     name:'脑力入门', icon:'🧠', desc:'脑力评分达到20',           check:s=>s.brainScore>=20 },
  { id:'brain_50',     name:'脑力进阶', icon:'🧠', desc:'脑力评分达到50',           check:s=>s.brainScore>=50 },
  { id:'daily_all',    name:'任务达人', icon:'📋', desc:'完成当日全部任务',        check:s=>s.missionsCompleted.length>=4 },
  { id:'nback_rookie',name:'N-Back新手', icon:'🧩', desc:'完成一次N-Back训练',       check:s=>s.nbackGames>=1 },
  { id:'schulte_rookie',name:'除草能手', icon:'🔍', desc:'完成一次舒尔特方格训练',    check:s=>s.schulteGames>=1 },
  { id:'gold_100',    name:'健康金100', icon:'🥇', desc:'累计获得100健康金',         check:s=>s.totalHealthGold>=100 },
  { id:'gold_1000',   name:'健康金1000',icon:'🏅', desc:'累计获得1000健康金',        check:s=>s.totalHealthGold>=1000 },
  { id:'coins_500',   name:'脑力币500', icon:'💰', desc:'累计获得500脑力币',         check:s=>s.totalCoinsEarned>=500 },
  { id:'streak_7',    name:'周冠军',    icon:'📅', desc:'连续签到7天',               check:s=>s.streak>=7 },
  { id:'streak_30',   name:'月之星',    icon:'🌙', desc:'连续签到30天',              check:s=>s.streak>=30 }
];

const NEIGHBORS = [
  { id:'n1', name:'李奶奶', emoji:'👵', ripeCount:3 },
  { id:'n2', name:'王爷爷', emoji:'👴', ripeCount:2 },
  { id:'n3', name:'张阿姨', emoji:'👩', ripeCount:4 },
  { id:'n4', name:'刘叔叔', emoji:'👨', ripeCount:2 },
  { id:'n5', name:'陈老师', emoji:'👩‍🏫',ripeCount:3 },
  { id:'n6', name:'赵伯伯', emoji:'👨‍🌾',ripeCount:4 }
];

const XP_PER_LEVEL = 100;
const NEIGHBOR_COOLDOWN = 60000;
const STEAL_POINTS_RATIO = 0.4;
const MEMORY_EMOJIS = ['🥕','🍅','🍓','🌽','🍉','🌻','🥦','🍆'];

// ===== 三模块·九大每日任务 =====
const DAILY_MISSIONS_CAT1 = [ // 核心认知训练
  { id:'morning_wake', name:'晨间唤醒', icon:'🌅', cat:1, desc:'完成1次认知训练', goal:1, reward:{coins:20,drops:0} },
  { id:'brain_full',   name:'脑力全开', icon:'🧠', cat:1, desc:'完成3种不同训练(记忆/专注/N-Back/除草)', goal:3, reward:{coins:50,drops:1}, type:'diverse' },
  { id:'excellent',    name:'精益求精', icon:'⭐', cat:1, desc:'任一关卡获得三星优秀评价', goal:1, reward:{coins:30,drops:0}, type:'excellent' },
];
const DAILY_MISSIONS_CAT2 = [ // 农场社交互动
  { id:'visit',        name:'邻里串门', icon:'🚪', cat:2, desc:'访问3个好友农场', goal:3, reward:{coins:15,drops:0} },
  { id:'farm_help',    name:'勤劳农夫', icon:'🧺', cat:2, desc:'偷菜/浇水/除虫累计5次', goal:5, reward:{coins:20,drops:1} },
  { id:'share',        name:'呼朋唤伴', icon:'📤', cat:2, desc:'分享游戏给好友', goal:1, reward:{coins:30,drops:0} },
];
const DAILY_MISSIONS_CAT3 = [ // 商业变现任务
  { id:'ad_fert',      name:'看广告领化肥', icon:'🧪', cat:3, desc:'观看1次激励视频得化肥', goal:1, reward:{coins:15,drops:0}, type:'ad' },
  { id:'ad_shield',    name:'看广告得护盾', icon:'🛡️', cat:3, desc:'观看1次激励视频得免战牌', goal:1, reward:{coins:15,drops:0}, type:'ad' },
  { id:'ad_lottery',   name:'幸运大转盘', icon:'🎰', cat:3, desc:'观看1次激励视频抽奖', goal:1, reward:{coins:15,drops:0}, type:'ad' },
];
const DAILY_MISSIONS = [...DAILY_MISSIONS_CAT1, ...DAILY_MISSIONS_CAT2, ...DAILY_MISSIONS_CAT3];

// 阶梯宝箱奖励配置
const CHEST_REWARDS = {
  3: { name:'青铜宝箱', coins:50, desc:'完成3个任务开启' },
  6: { name:'白银宝箱', coins:100, desc:'完成6个任务开启', extra:'一次抽奖' },
  9: { name:'黄金宝箱', coins:200, desc:'完成全部9个任务', extra:'稀有农场装饰+免邮券' },
};

// ==============================
// STATE
// ==============================
let state = {
  points: 10,
  xp: 0,
  level: 1,
  plots: Array.from({length:TOTAL_PLOTS}, () => ({ crop:null, plantedAt:null, watered:false })),
  seeds: { carrot:5, tomato:3, strawberry:3, corn:2, watermelon:1, sunflower:0 },
  cropsUnlocked: 3,
  totalHarvests: 0,
  totalPlanted: 0,
  totalSteals: 0,
  totalSpent: 0,
  adsWatched: 0,
  memoryWins: 0,
  mathGamesPlayed: 0,
  mathHighScore: 0,
  sequenceGamesPlayed: 0,
  sequenceHighScore: 0,
  brainScore: 0,
  brainHistory: [],
  // Triple token system
  sunDrops: 0,
  healthGold: 0,
  totalCoinsEarned: 0,
  totalHealthGold: 0,
  dailyBrainCoinsEarned: 0,
  maxDailyBrainCoins: 100,
  // New games
  nbackGames: 0,
  nbackHighScore: 0,
  // Achievement tracking
  totalTrainings: 0,
  totalWater: 0,
  excellentStreak: 0,
  schulteFastTime: null,
  nightSteals: 0,
  farmPlots: 1,
  visitedCount: 0,
  lotteryWins: 0,
  dailyAdPoints: 0,

  schulteGames: 0,
  schulteHighScore: 0,
  // Anti-frustration
  consecutiveFails: 0,
  // Invite
  invitesCount: 0,

  dailyMissions: [],
  missionsCompleted: [],
  chestsClaimed: [], // track which chest tiers claimed: ['3','6','9']
  missionCategories: [], // For visual grouping
  lastMissionReset: null,
  makeUpUsed: 0, // make-up used today (for ad-based make-up)

  dailyStats: {},
  dailyPointsEarned: 0,

  memoryBestMoves: 99,
  memoryGamesPlayed: 0,
  attentionGames: 0,
  attentionHighScore: 0,
  badges: [],
  shopHistory: [],
  neighborCooldowns: {},
  lastLogin: null,
  streak: 0,
  selectedTool: 'plant',
  selectedSeed: 'carrot',
  sessionStart: Date.now()
};

let memoryGame = { cards:[], flipped:[], matched:0, moves:0, time:0, timer:null, active:false };
let attentionGame = { active:false, score:0, hits:0, miss:0, level:1, timer:null };
let growInterval = null;
let clockInterval = null;
let memoryLock = false;
let mathGame = { active:false, score:0, round:0, total:10, num1:0, num2:0, op:'+', answer:0, timeLeft:10, timer:null, correct:0, wrong:0 };
let seqGame = { active:false, sequence:[], playerSeq:[], round:0, maxRound:0, state:'idle', timer:null, isPlayerTurn:false };
let nbackGame = { active:false, round:0, total:10, sequence:[], currentIdx:0, score:0, n:1, timer:null, state:'waiting' };
let schulteGame = { active:false, grid:[], target:0, found:0, total:15, startTime:0, score:0, timer:null, state:'waiting' };
let failCount = 0; // consecutive fails tracker



// ==============================
// SAVE / LOAD
// ==============================
const SAVE_KEY = 'brainfarm_state';

function saveState() {
  try {
    const data = JSON.parse(JSON.stringify(state));
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch(e) { /* ignore */ }
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    Object.assign(state, saved);
    return true;
  } catch(e) { return false; }
}

function resetState() {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
}

// ==============================
// UTILITY
// ==============================
function $(id) { return document.getElementById(id); }
function qs(s, p) { return (p||document).querySelector(s); }
function qsa(s, p) { return (p||document).querySelectorAll(s); }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
}

function showFloatPoints(x, y, text) {
  const el = document.createElement('div');
  el.className = 'float-points';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// ==============================
// NAVIGATION
// ==============================
function switchView(viewId) {
  qsa('.view').forEach(v => v.classList.remove('active'));
  qsa('.nav-btn').forEach(b => b.classList.remove('active'));
  $(viewId).classList.add('active');
  qs('.nav-btn[data-view="' + viewId + '"]').classList.add('active');
}

// ==============================
// LEVEL / XP
// ==============================
function xpForLevel(lvl) { return lvl * XP_PER_LEVEL; }

function addXP(amount) {
  state.xp += amount;
  while (state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level++;
  }
  updateHeader();
  checkBadges();
  saveState();
}

// ==============================
// HEADER UPDATE
// ==============================
function updateHeader() {
  $('points-display').textContent = '🧠 ' + state.points;
  $('level-display').textContent = '🏆 Lv.' + state.level;
  $('xp-display').textContent = '📈 ' + state.xp + '/' + xpForLevel(state.level);
  var sd = $('sundrops-display');
  var hg = $('healthgold-display');
  if (sd) sd.textContent = '💧 ' + state.sunDrops;
  if (hg) hg.textContent = '🏅 ' + state.healthGold;
}

// ==============================
// FARM SYSTEM
// ==============================
function renderFarm() {
  const grid = $('farm-grid');
  grid.innerHTML = '';
  state.plots.forEach((plot, i) => {
    const div = document.createElement('div');
    div.className = 'plot';
    div.dataset.index = i;

    if (!plot.crop) {
      div.classList.add('empty');
      div.innerHTML = '<span class="plot-empty-icon">+</span>';
    } else {
      const crop = CROPS[plot.crop];
      const elapsed = (Date.now() - plot.plantedAt) / 1000;
      const boost = (state.speedBoostUntil && Date.now() < state.speedBoostUntil) ? 1.3 : 1.0;
      const progress = Math.min(1, elapsed / (crop.growTime / boost));
      const isRipe = progress >= 1;

      div.innerHTML = '<span class="plot-emoji">' + (isRipe ? crop.emoji : '🌱') + '</span>';

      if (!isRipe) {
        const bar = document.createElement('div');
        bar.className = 'grow-bar';
        bar.style.width = (progress * 100) + '%';
        div.appendChild(bar);
        const tt = document.createElement('span');
        tt.className = 'plot-tooltip';
        tt.textContent = Math.floor(progress * 100) + '%';
        div.appendChild(tt);
      } else {
        div.classList.add('harvestable');
      }
      if (plot.watered) div.classList.add('watered');
    }

    div.addEventListener('click', () => onPlotClick(i));
    grid.appendChild(div);
  });
}

function onPlotClick(index) {
  const tool = state.selectedTool;
  if (tool === 'plant') handlePlant(index);
  else if (tool === 'water') handleWater(index);
  else if (tool === 'harvest') handleHarvest(index);
}

function handlePlant(index) {
  const plot = state.plots[index];
  if (plot.crop) return;
  const seedId = state.selectedSeed;
  const crop = CROPS[seedId];
  if (!crop) return;
  if ((state.seeds[seedId] || 0) <= 0) {
    showToast('种子不够了！点击种子下方的"购买"按钮');
    return;
  }
  state.seeds[seedId]--;
  plot.crop = seedId;
  plot.plantedAt = Date.now();
  plot.watered = false;
  state.totalPlanted++;
  trackDailyStat('plant', 1);
  updateCropsUnlocked();
  renderFarm();
  renderSeedPanel();
  saveState();
}

function handleWater(index) {
  const plot = state.plots[index];
  if (!plot.crop || plot.watered) return;
  const elapsed = (Date.now() - plot.plantedAt) / 1000;
  const crop = CROPS[plot.crop];
  if (elapsed / crop.growTime >= 1) return;
  plot.watered = true;
trackDailyStat('water', 1);
  state.totalWater = (state.totalWater||0) + 1;
  const remaining = crop.growTime - elapsed;
  plot.plantedAt -= remaining * 0.3 * 1000;
  renderFarm();
  saveState();
}

function handleHarvest(index) {
  const plot = state.plots[index];
  if (!plot.crop) return;
  const crop = CROPS[plot.crop];
  const elapsed = (Date.now() - plot.plantedAt) / 1000;
  if (elapsed < crop.growTime) return;
  state.points += crop.points;
  addXP(crop.xpReward);
  state.totalHarvests++;
  trackDailyStat('harvest', 1);
  state.seeds[plot.crop] = (state.seeds[plot.crop] || 0) + rand(0, 1);
  plot.crop = null;
  plot.plantedAt = null;
  plot.watered = false;
  const rect = $('farm-grid').getBoundingClientRect();
  showFloatPoints(rect.left + rect.width/2 - 20, rect.top + 10, '+' + crop.points + '⭐');
  trackDailyStat('points', crop.points);
  renderFarm();
  renderShop();
  updateAchievements();
  checkBadges();
  saveState();
}

function updateCropsUnlocked() {
  const used = new Set(state.plots.filter(p => p.crop).map(p => p.crop));
  state.cropsUnlocked = used.size;
}

// ==============================
// SEED PANEL
// ==============================
function renderSeedPanel() {
  const grid = $('seed-grid');
  grid.innerHTML = '';
  CROP_LIST.forEach(crop => {
    const div = document.createElement('div');
    div.className = 'seed-option';
    if (state.selectedSeed === crop.id) div.classList.add('active');
    const count = state.seeds[crop.id] || 0;
    div.innerHTML = '<span class="crop-emoji">' + crop.emoji + '</span>' +
      '<span class="crop-name">' + crop.name + '</span>' +
      '<span style="font-size:0.6rem;color:var(--text-tertiary);margin:2px 0">⏱' + crop.growTime + 's +' + crop.points + '⭐ · x' + count + '</span>' +
      '<button class="buy-seed-btn">购买 ' + crop.seedCost + '⭐</button>';
    div.addEventListener('click', (e) => {
      if (e.target.classList.contains('buy-seed-btn')) return;
      state.selectedSeed = crop.id;
      renderSeedPanel();
    });
    const buyBtn = div.querySelector('.buy-seed-btn');
    buyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      buySeeds(crop.id, 1);
    });
    grid.appendChild(div);
  });
}

function toggleSeedPanel(show) {
  $('seed-panel').classList.toggle('visible', show);
}

// ==============================
// GROWTH TICK
// ==============================
function tickGrowth() {
  if (state.speedBoostUntil && Date.now() > state.speedBoostUntil) state.speedBoostUntil = null;
  let changed = false;
  state.plots.forEach(plot => {
    if (!plot.crop) return;
    const crop = CROPS[plot.crop];
    const elapsed = (Date.now() - plot.plantedAt) / 1000;
    if (elapsed >= crop.growTime) changed = true;
  });
  if (changed) renderFarm();
}

// ==============================
// NEIGHBOR / STEAL SYSTEM
// ==============================
function openNeighborModal() {
  $('neighbor-modal').classList.add('visible');
  renderNeighborList();
}

function closeNeighborModal() {
  $('neighbor-modal').classList.remove('visible');
}

function renderNeighborList() {
  const list = $('neighbor-list');
  list.innerHTML = '';
  list.style.display = '';
  $('neighbor-farm').style.display = 'none';

  NEIGHBORS.forEach(nb => {
    const div = document.createElement('div');
    div.className = 'neighbor-card';
    const cdKey = 'nb_' + nb.id;
    const lastSteal = state.neighborCooldowns[cdKey] || 0;
    const remaining = NEIGHBOR_COOLDOWN - (Date.now() - lastSteal);
    const canSteal = remaining <= 0;
    if (!canSteal) div.classList.add('disabled');
    else div.classList.add('ready');

    div.innerHTML = '<div class="nb-emoji">' + nb.emoji + '</div>' +
      '<div class="nb-name">' + nb.name + '</div>' +
      '<div class="nb-status">' + (canSteal ? '🌾 可偷取' : '⏱ ' + Math.ceil(remaining/1000) + 's') + '</div>';

    if (canSteal) {
      div.addEventListener('click', () => openNeighborFarm(nb));
    }
    list.appendChild(div);
  });
}

function openNeighborFarm(nb) {
  $('neighbor-list').style.display = 'none';
  $('neighbor-farm').style.display = '';
  $('neighbor-name').textContent = nb.emoji + ' ' + nb.name + ' 的农场';

  const grid = $('neighbor-grid');
  grid.innerHTML = '';
  const stealsLeft = nb.ripeCount;
  const cropsHere = [];
  for (let i = 0; i < 9; i++) {
    const isRipe = i < stealsLeft;
    const crop = CROP_LIST[i % CROP_LIST.length];
    cropsHere.push(isRipe ? crop : null);
  }

  cropsHere.forEach((crop, i) => {
    const div = document.createElement('div');
    div.className = 'plot' + (crop ? ' harvestable' : ' empty');
    div.innerHTML = crop ? '<span class="plot-emoji">' + crop.emoji + '</span>' :
      '<span style="color:var(--brown-300);font-size:1.2rem">-</span>';
    if (crop) {
      div.addEventListener('click', () => doSteal(nb, crop, div, i));
    }
    grid.appendChild(div);
  });

  $('steal-hint').textContent = '点击成熟的作物偷取！';
  $('steal-result').textContent = '';
  $('steal-result').className = 'steal-result';
}

function doSteal(nb, crop, div) {
  const cdKey = 'nb_' + nb.id;
  const points = Math.floor(crop.points * STEAL_POINTS_RATIO);
  state.points += points;
  state.totalSteals++;
  trackDailyStat('steal', 1);
  var h = new Date().getHours();
  if (h >= 0 && h < 5) state.nightSteals = (state.nightSteals||0) + 1;
  state.neighborCooldowns[cdKey] = Date.now();

  div.classList.remove('harvestable');
  div.classList.add('empty');
  div.innerHTML = '<span style="color:var(--brown-300);font-size:1.2rem">-</span>';

  const result = $('steal-result');
  result.textContent = '✅ 成功偷取 ' + crop.emoji + '！+' + points + '⭐';
  result.className = 'steal-result success';
  $('steal-hint').textContent = '已偷取成功，返回列表查看其他邻居';

  updateHeader();
  renderShop();
  checkBadges();
  saveState();
}

// ==============================
// MEMORY GAME
// ==============================
function initMemoryGame() {
  const grid = $('card-grid');
  grid.innerHTML = '';
  const pairs = [...MEMORY_EMOJIS].sort(() => Math.random() - 0.5).slice(0, 8);
  const cards = [...pairs, ...pairs].sort(() => Math.random() - 0.5);
  memoryGame.cards = cards;
  memoryGame.flipped = [];
  memoryGame.matched = 0;
  memoryGame.moves = 0;
  memoryGame.time = 0;
  memoryGame.active = false;
  memoryLock = false;
  if (memoryGame.timer) { clearInterval(memoryGame.timer); memoryGame.timer = null; }

  cards.forEach((emoji, i) => {
    const div = document.createElement('div');
    div.className = 'memory-card';
    div.dataset.index = i;
    div.innerHTML = '<span class="card-back">❓</span>';
    div.addEventListener('click', () => flipCard(i));
    grid.appendChild(div);
  });

  $('memory-score').textContent = '0';
  $('memory-matches').textContent = '0';
  $('memory-moves').textContent = '0';
  $('memory-time').textContent = '00';
  $('memory-start').disabled = false;
  $('memory-start').textContent = '开始游戏';
}

function startMemoryGame() {
  if (memoryGame.active) return;
  if (!memoryGame.cards.length) { initMemoryGame(); return; }
  memoryGame.active = true;
  memoryGame.time = 0;
  if (memoryGame.timer) clearInterval(memoryGame.timer);
  memoryGame.timer = setInterval(() => {
    memoryGame.time++;
    $('memory-time').textContent = memoryGame.time;
  }, 1000);
  $('memory-start').disabled = true;
  $('memory-start').textContent = '游戏中...';
}

function flipCard(index) {
  if (!memoryGame.active || memoryLock) return;
  const card = qs('.memory-card[data-index="' + index + '"]');
  if (!card || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  if (memoryGame.flipped.length >= 2) return;
  card.classList.add('flipped');
  card.innerHTML = memoryGame.cards[index];
  memoryGame.flipped.push(index);

  if (memoryGame.flipped.length === 2) {
    memoryGame.moves++;
    $('memory-moves').textContent = memoryGame.moves;
    memoryLock = true;
    const [i1, i2] = memoryGame.flipped;
    if (memoryGame.cards[i1] === memoryGame.cards[i2]) {
      const c1 = qs('.memory-card[data-index="' + i1 + '"]');
      const c2 = qs('.memory-card[data-index="' + i2 + '"]');
      c1.classList.add('matched');
      c2.classList.add('matched');
      memoryGame.matched++;
      $('memory-matches').textContent = memoryGame.matched;
      memoryGame.flipped = [];
      memoryLock = false;
      if (memoryGame.matched === 8) endMemoryGame(true);
    } else {
      setTimeout(() => {
        const c1 = qs('.memory-card[data-index="' + i1 + '"]');
        const c2 = qs('.memory-card[data-index="' + i2 + '"]');
        if (c1 && !c1.classList.contains('matched')) {
          c1.classList.remove('flipped');
          c1.innerHTML = '<span class="card-back">❓</span>';
        }
        if (c2 && !c2.classList.contains('matched')) {
          c2.classList.remove('flipped');
          c2.innerHTML = '<span class="card-back">❓</span>';
        }
        memoryGame.flipped = [];
        memoryLock = false;
      }, 800);
    }
  }
}

function checkExcellent() { trackDailyStat('excellent', 1); }
function endMemoryGame(won) {
  memoryGame.active = false;
  if (memoryGame.timer) { clearInterval(memoryGame.timer); memoryGame.timer = null; }
  $('memory-start').disabled = false;
  $('memory-start').textContent = '再来一局';

  if (won) {
    var finalScore = Math.max(10, 50 - memoryGame.moves) + Math.max(0, 30 - memoryGame.time);
    if (finalScore >= 40) {
      checkExcellent();
      state.excellentStreak = (state.excellentStreak||0) + 1;
    } else {
      state.excellentStreak = 0;
    }
    var bonus = finalScore;
    state.points += bonus;
    addXP(30);
    state.memoryWins++;
  state.totalTrainings = (state.totalTrainings||0) + 1;
    if (memoryGame.moves < state.memoryBestMoves) state.memoryBestMoves = memoryGame.moves;
    state.memoryGamesPlayed++;
    trackDailyStat('memory', 1);
    trackDailyStat('points', bonus);
    $('memory-score').textContent = '+' + bonus + '⭐';
    showToast('🎉 记忆游戏完成！+' + bonus + '⭐');
    updateHeader();
    renderShop();
    updateAchievements();
    checkBadges();
    saveState();
  }
}

// ==============================
// ATTENTION GAME
// ==============================
function startAttentionGame() {
  const area = $('attention-area');
  area.innerHTML = '';
  attentionGame.active = true;
  attentionGame.score = 0;
  attentionGame.hits = 0;
  attentionGame.miss = 0;
  attentionGame.level = 1;
  $('attention-score').textContent = '0';
  $('attention-hits').textContent = '0';
  $('attention-miss').textContent = '0';
  $('attention-level').textContent = '1';
  $('attention-start').disabled = true;
  $('attention-start').textContent = '训练中...';
  spawnAttentionTarget();
}

function spawnAttentionTarget() {
  if (!attentionGame.active) return;
  const area = $('attention-area');
  const size = Math.max(50, 70 - attentionGame.level * 2);
  const x = rand(10, area.clientWidth - size - 10);
  const y = rand(10, area.clientHeight - size - 10);
  const emoji = CROP_LIST[rand(0, CROP_LIST.length - 1)].emoji;
  const target = document.createElement('div');
  target.className = 'attention-target';
  target.textContent = emoji;
  target.style.left = x + 'px';
  target.style.top = y + 'px';
  target.style.width = size + 'px';
  target.style.height = size + 'px';
  target.style.fontSize = (size * 0.7) + 'px';
  target.addEventListener('click', () => hitAttentionTarget(target));
  area.appendChild(target);

  const disappearTime = Math.max(600, 2000 - attentionGame.level * 100);
  attentionGame.timer = setTimeout(() => {
    if (target.parentNode) {
      target.remove();
      attentionGame.miss++;
      $('attention-miss').textContent = attentionGame.miss;
      if (attentionGame.miss >= 10) {
        endAttentionGame();
      } else if (attentionGame.active) {
        spawnAttentionTarget();
      }
    }
  }, disappearTime);
}

function hitAttentionTarget(target) {
  if (!attentionGame.active) return;
  if (attentionGame.timer) { clearTimeout(attentionGame.timer); attentionGame.timer = null; }
  target.remove();
  attentionGame.hits++;
  attentionGame.score += attentionGame.level;
  $('attention-hits').textContent = attentionGame.hits;
  $('attention-score').textContent = attentionGame.score;

  if (attentionGame.hits % 5 === 0) {
    attentionGame.level++;
    $('attention-level').textContent = attentionGame.level;
  }
  spawnAttentionTarget();
}

function endAttentionGame() {
  attentionGame.active = false;
  if (attentionGame.timer) { clearTimeout(attentionGame.timer); attentionGame.timer = null; }
  const points = attentionGame.score;
  state.points += points;
  addXP(20 + attentionGame.level * 5);
  trackDailyStat('points', points);
  state.attentionGames++;
  trackDailyStat('attention', 1);
  if (attentionGame.score >= 30) {
    checkExcellent();
    state.excellentStreak = (state.excellentStreak||0) + 1;
  } else {
    state.excellentStreak = 0;
  }
  if (attentionGame.score > state.attentionHighScore) {
    state.attentionHighScore = attentionGame.score;
  }
  $('attention-start').disabled = false;
  $('attention-start').textContent = '开始训练';
  showToast('👀 专注训练完成！+' + points + '⭐');
  updateHeader();
  renderShop();
  updateAchievements();
  checkBadges();
  saveState();
  $('attention-area').innerHTML =
    '<div class="attention-placeholder">得分: ' + attentionGame.score + ' 分</div>';
}

// ==============================
// SHOP
// ==============================
function renderShop() {
  const grid = $('shop-grid');
  const owned = new Set(state.shopHistory);
  grid.innerHTML = '';
  SHOP_ITEMS.forEach(item => {
    const div = document.createElement('div');
    div.className = 'shop-item';
    const isOwned = owned.has(item.id);
    if (isOwned) div.classList.add('owned');
    const canBuy = state.points >= item.cost && !isOwned;
    div.innerHTML = '<div class="item-emoji">' + item.emoji + '</div>' +
      '<div class="item-name">' + item.name + '</div>' +
      '<div class="item-desc">' + item.desc + '</div>' +
      '<div class="item-cost">' + (isOwned ? '已兑换' : item.cost + ' ⭐') + '</div>' +
      '<button class="buy-btn"' + (canBuy ? '' : ' disabled') + '>' +
      (isOwned ? '已拥有' : '兑换') + '</button>';
    const btn = div.querySelector('.buy-btn');
    if (canBuy) {
      btn.addEventListener('click', () => openRewardModal(item));
    }
    grid.appendChild(div);
  });
  $('shop-points').textContent = state.points;
}

function openRewardModal(item) {
  $('reward-modal').classList.add('visible');
  $('reward-detail').innerHTML =
    '<div class="rd-emoji">' + item.emoji + '</div>' +
    '<div class="rd-name">' + item.name + '</div>' +
    '<div class="rd-desc" style="font-size:0.82rem;color:var(--gray-500);margin-top:4px">' + item.desc + '</div>' +
    '<div class="rd-cost">' + item.cost + ' ⭐</div>';
  $('reward-note').textContent = '';
  const claimBtn = $('reward-claim-btn');
  claimBtn.dataset.itemId = item.id;
  claimBtn.dataset.itemCost = item.cost;
  claimBtn.style.display = '';
  claimBtn.textContent = '确认兑换';
}

function claimReward() {
  const btn = $('reward-claim-btn');
  const itemId = btn.dataset.itemId;
  const cost = parseInt(btn.dataset.itemCost);
  if (state.points < cost || state.shopHistory.includes(itemId)) return;
  state.points -= cost;
  state.totalSpent += cost;
  state.shopHistory.push(itemId);
  $('reward-detail').innerHTML =
    '<div class="rd-emoji">🎉</div>' +
    '<div class="rd-success" style="font-size:1.2rem;color:var(--green-600);font-weight:700">兑换成功！</div>' +
    '<div style="font-size:0.85rem;color:var(--gray-500);margin-top:8px">已兑换物品将在后续联系您发货</div>';
  btn.style.display = 'none';
  updateHeader();
  renderShop();
  checkBadges();
  saveState();
}

function closeRewardModal() {
  $('reward-modal').classList.remove('visible');
}

// ==============================
// ACHIEVEMENTS
// ==============================
function updateAchievements() {
  var tp = document.getElementById('total-points');
  var ss = document.getElementById('stat-streak');
  var bs = document.getElementById('brain-score');
  var tc = document.getElementById('ach-trainings');
  var ac = document.getElementById('ach-count');
  if (tp) tp.textContent = state.points;
  if (ss) ss.textContent = state.streak + '天';
  if (bs) bs.textContent = state.brainScore;
  if (tc) tc.textContent = state.totalTrainings || 0;
  if (ac) ac.textContent = (state.achievementsClaimed||[]).length + '/' + ACHIEVEMENTS.length;
}

function checkBadges() {
  const earned = new Set(state.badges);
  let newBadge = false;
  BADGES.forEach(function(badge) {
    if (!earned.has(badge.id) && badge.check(state)) {
      state.badges.push(badge.id);
      newBadge = true;
      setTimeout(function() { showToast('🏅 解锁成就: ' + badge.name + ' ' + badge.icon); }, 100);
    }
  });
  if (newBadge) renderBadges();
  // Also check achievements
  checkAchievements();
}

function calculateBrainScore() {
  const scores = [
    Math.min(state.memoryWins * 15, 100),
    Math.min(Math.floor(state.attentionHighScore / 2), 100),
    Math.min(state.mathHighScore * 10, 100),
    Math.min(state.sequenceHighScore * 10, 100)
  ];
  const gameScores = scores.filter(s => s > 0);
  const avgGame = gameScores.length ? gameScores.reduce((a,b)=>a+b,0)/gameScores.length : 0;
  state.brainScore = Math.round(avgGame * 0.5 + Math.min(Math.floor(state.totalHarvests/2),60) * 0.15 +
    Math.min(state.level*8,80) * 0.2 + Math.min(state.streak*5,50) * 0.15);
  state.brainScore = Math.min(state.brainScore, 100);
  const el = $('brain-score');
  if (el) el.textContent = state.brainScore;
  const lEl = $('brain-level');
  if (lEl) lEl.textContent = state.brainScore >= 80 ? '🌟 优秀' :
    state.brainScore >= 60 ? '👍 良好' : state.brainScore >= 40 ? '💪 努力中' : '🌱 开始训练';
  // Record history
  if (!state.brainHistory) state.brainHistory = [];
  const today = new Date().toDateString();
  const last = state.brainHistory[state.brainHistory.length - 1];
  if (!last || last.date !== today) {
    state.brainHistory.push({ date:today, score:state.brainScore,
      memory:scores[0], attention:scores[1], math:scores[2], sequence:scores[3] });
    if (state.brainHistory.length > 30) state.brainHistory = state.brainHistory.slice(-30);
  }
}

function renderBadges() {
  // Use new achievement system for rich display
  renderAchievements();
}


// ==============================
// AD REWARDS CONFIG
// ==============================
const AD_REWARDS = {
  bonus:    { id:'bonus',     name:'每日福利',       icon:'🎁', points:8,  limit:3 },
  double:   { id:'double',    name:'双倍加持',       icon:'⭐', effect:'double_next', limit:2 },
  speed:    { id:'speed',     name:'生长加速',       icon:'🚀', effect:'speed_crops',  limit:2 },
  energy:   { id:'energy',    name:'体力补充',       icon:'⚡', effect:'refill_energy',limit:3 },
  lottery:  { id:'lottery',   name:'幸运抽奖',       icon:'🎰', points:'rand',         limit:2 },
  freeship: { id:'freeship',  name:'免邮券',         icon:'📦', effect:'freeship',     limit:1 },
};

// ==============================
// AD SYSTEM
// ==============================
function openAdModal(rewardType) {
  rewardType = rewardType || 'bonus';
  var reward = AD_REWARDS[rewardType];
  if (!reward) reward = AD_REWARDS.bonus;
  if (!state.dailyAdRewards) state.dailyAdRewards = {};
  var dailyCount = state.dailyAdRewards[rewardType] || 0;
  if (dailyCount >= reward.limit) { showToast('今天看够啦，明天再来吧 📺'); return; }
  var desc = reward.icon + ' ' + reward.name;
  if (reward.points === 'rand') desc += ' (10~50随机)';
  else if (reward.points > 0) desc += ' (+' + reward.points + '⭐)';
  else if (reward.effect === 'double_next') desc += ' (下次双倍)';
  else if (reward.effect === 'speed_crops') desc += ' (加速30%)';
  else if (reward.effect === 'refill_energy') desc += ' (+30体力)';
  
  $('ad-modal').classList.add('visible');
  $('ad-claim-btn').style.display = 'none';
  $('ad-claim-btn').onclick = null;
  $('ad-message').textContent = '📺 观看视频可获';
  var rn = $('ad-reward-name');
  if (rn) rn.textContent = desc;
  $('ad-countdown').textContent = '5';
  $('ad-progress-bar').style.width = '0%';
  var count = 5;
  var timer = setInterval(function() {
    count--;
    $('ad-countdown').textContent = count;
    $('ad-progress-bar').style.width = ((5-count)/5*100)+'%';
    $('ad-message').textContent = count>0 ? '广告播放中... '+count+'s' : '即将完成！';
    if (count <= 0) {
      clearInterval(timer);
      $('ad-progress-bar').style.width = '100%';
      $('ad-message').textContent = '✅ 观看完成！';
      $('ad-countdown').textContent = '✓';
      $('ad-claim-btn').style.display = '';
      $('ad-claim-btn').onclick = function() { claimAdReward(rewardType); closeAdModal(); };
    }
  }, 1000);
}

function claimAdReward(rewardType) {
  var reward = AD_REWARDS[rewardType] || AD_REWARDS.bonus;
  if (!state.dailyAdRewards) state.dailyAdRewards = {};
  state.dailyAdRewards[rewardType] = (state.dailyAdRewards[rewardType] || 0) + 1;
  state.adsWatched++;
  trackDailyStat('ad', 1);
  var msg = '';
  if (rewardType === 'bonus') {
    var b = reward.points + rand(0,4); state.points += b; msg = '🎁 +'+b+'脑力币'; trackDailyStat('points',b);
  } else if (rewardType === 'double') {
    state.nextDoubleActive = true; msg = '⭐ 下次训练翻倍！';
  } else if (rewardType === 'speed') {
    state.speedBoostUntil = Date.now() + 600000; msg = '🚀 加速10分钟！';
  } else if (rewardType === 'energy') {
    state.energy = Math.min(100,(state.energy||100)+30); msg = '⚡ 体力+30';
  } else if (rewardType === 'lottery') {
    var b = rand(10,50); state.points += b; msg = '🎰 抽中+'+b+'脑力币'; trackDailyStat('points',b);
  } else if (rewardType === 'freeship') {
    state.hasFreeShipping = true; msg = '📦 获得免邮券！';
  }
  updateHeader(); checkBadges(); saveState(); showToast('📺 '+msg);
}

function closeAdModal() {
  $('ad-modal').classList.remove('visible');
}

// ==============================
// N-BACK TRAINING → 包装为"播种验证"
// ==============================
function startNbackGame() {
  nbackGame.active = true;
  nbackGame.round = 0;
  nbackGame.total = 10;
  nbackGame.score = 0;
  nbackGame.n = 1 + Math.min(state.level - 1, 3);
  nbackGame.sequence = [];
  nbackGame.currentIdx = 0;
  $('nback-score').textContent = '0';
  $('nback-round').textContent = '0/10';
  $('nback-level').textContent = 'N=' + nbackGame.n;
  $('nback-start').disabled = true;
  $('nback-start').textContent = '观察种子...';
  $('nback-feedback').textContent = '';
  $('nback-feedback').className = 'nback-feedback';
  document.querySelectorAll('.nback-btn').forEach(b => { b.disabled = true; b.classList.remove('nback-active'); });
  const emojis = ['🥕','🍅','🍓','🌽','🍉','🌻'];
  nbackGame.sequence = [];
  for (let i = 0; i < 10; i++) nbackGame.sequence.push(emojis[Math.floor(Math.random()*emojis.length)]);
  showNbackSeed(0);
}
function showNbackSeed(idx) {
  if (idx >= 10) { endNbackGame(); return; }
  nbackGame.currentIdx = idx;
  const emoji = nbackGame.sequence[idx];
  const display = $('nback-display');
  display.textContent = emoji;
  display.style.animation = 'popIn 0.3s ease';
  $('nback-round').textContent = (idx+1) + '/10';
  setTimeout(() => { display.textContent = '❓'; display.style.animation = '';
    nbackGame.state = 'waiting';
    document.querySelectorAll('.nback-btn').forEach(b => b.disabled = false);
    $('nback-feedback').textContent = idx >= nbackGame.n ? '跟上一步相同吗？' : '记住这个种子！';
    $('nback-feedback').className = 'nback-feedback';
  }, 1200);
}
function nbackAnswer(isMatch) {
  if (nbackGame.state !== 'waiting') return;
  nbackGame.state = 'answered';
  document.querySelectorAll('.nback-btn').forEach(b => b.disabled = true);
  const idx = nbackGame.currentIdx;
  const prev = idx - nbackGame.n;
  let correct = false;
  if (prev >= 0) correct = (nbackGame.sequence[idx] === nbackGame.sequence[prev]) === isMatch;
  else correct = !isMatch;
  if (correct) {
    nbackGame.score += 10 + nbackGame.n * 2;
    $('nback-feedback').textContent = '✅ 正确！+' + (10 + nbackGame.n * 2) + '分';
    $('nback-feedback').className = 'nback-feedback correct';
    state.consecutiveFails = 0;
  } else {
    $('nback-feedback').textContent = '❌ 不对哦，继续加油💪';
    $('nback-feedback').className = 'nback-feedback wrong';
    state.consecutiveFails++;
    if (state.consecutiveFails >= 3 && nbackGame.n > 1) {
      nbackGame.n--;
      state.consecutiveFails = 0;
      showToast('🌱 已降低难度，加油！');
      $('nback-level').textContent = 'N=' + nbackGame.n;
    }
  }
  $('nback-score').textContent = nbackGame.score;
  setTimeout(() => showNbackSeed(idx + 1), 900);
}
function endNbackGame() {
  nbackGame.active = false;
  $('nback-start').disabled = false;
  $('nback-start').textContent = '开始训练';
  document.querySelectorAll('.nback-btn').forEach(b => b.disabled = true);
  $('nback-display').textContent = '🧠';
  const points = nbackGame.score;
  state.points += points;
  addXP(15 + points);
  state.nbackGames++;
  if (nbackGame.score >= 60) checkExcellent();
  if (nbackGame.score > state.nbackHighScore) state.nbackHighScore = nbackGame.score;
  trackDailyStat('memory', 1);
  var earn = Math.min(points, state.maxDailyBrainCoins - state.dailyBrainCoinsEarned);
  if (earn > 0) trackDailyStat('points', earn);
  showToast('🧩 N-Back完成！+' + points + '脑力币🌱');
  updateHeader(); updateAchievements(); checkBadges(); calculateBrainScore(); saveState();
}

// ==============================
// SCHULTE GRID → 包装为"除草/除虫"
// ==============================
function startSchulteGame() {
  schulteGame.active = true;
  schulteGame.found = 0;
  schulteGame.total = 15;
  schulteGame.score = 0;
  $('schulte-score').textContent = '0';
  $('schulte-found').textContent = '0/15';
  $('schulte-start').disabled = true;
  $('schulte-start').textContent = '找害虫中...';
  $('schulte-feedback').textContent = '';
  $('schulte-feedback').className = 'schulte-feedback';
  var grid = $('schulte-grid');
  grid.innerHTML = '';
  var targets = ['🐛','🐜','🦗','🐞'];
  var target = targets[Math.floor(Math.random()*targets.length)];
  var distracts = ['🌿','🍃','🌱','🌾','🌸','🍀'];
  schulteGame.target = target;
  $('schulte-target').textContent = '🔍 找到: ' + target;
  var size = 5;
  var total = size * size;
  var targetCount = Math.min(15, Math.floor(total*0.4));
  var positions = Array.from({length:total},(_,i)=>i).sort(()=>Math.random()-0.5).slice(0,targetCount);
  for (var i=0;i<total;i++) {
    var div = document.createElement('div');
    div.className = 'schulte-cell';
    div.dataset.index = i;
    var isT = positions.includes(i);
    div.textContent = isT ? target : distracts[Math.floor(Math.random()*distracts.length)];
    div.dataset.isTarget = isT ? '1' : '0';
    div.addEventListener('click', function() { clickSchulteCell(this, this.dataset.isTarget==='1'); });
    grid.appendChild(div);
  }
  schulteGame.total = targetCount;
  $('schulte-found').textContent = '0/'+targetCount;
  var timeLimit = Math.max(20, 60 - state.level * 2);
  if (schulteGame.timer) clearInterval(schulteGame.timer);
  var timeLeft = timeLimit;
  $('schulte-timer').textContent = '⏱ '+timeLeft+'s';
  schulteGame.timer = setInterval(function() {
    timeLeft--;
    $('schulte-timer').textContent = '⏱ '+timeLeft+'s';
    if (timeLeft<=0) { clearInterval(schulteGame.timer); endSchulteGame(); }
  }, 1000);
}
function clickSchulteCell(div, isT) {
  if (!schulteGame.active || div.classList.contains('found')) return;
  if (isT) {
    div.classList.add('found');
    schulteGame.found++;
    schulteGame.score += 10;
    $('schulte-score').textContent = schulteGame.score;
    $('schulte-found').textContent = schulteGame.found+'/'+schulteGame.total;
    if (schulteGame.found >= schulteGame.total) endSchulteGame();
  } else {
    div.classList.add('wrong-click');
    setTimeout(function(){div.classList.remove('wrong-click');},300);
    schulteGame.score = Math.max(0, schulteGame.score-2);
    $('schulte-score').textContent = schulteGame.score;
  }
}
function endSchulteGame() {
  schulteGame.active = false;
  if (schulteGame.timer) clearInterval(schulteGame.timer);
  $('schulte-start').disabled = false;
  $('schulte-start').textContent = '开始训练';
  var points = schulteGame.score;
  state.points += points;
  addXP(15 + points);
  state.schulteGames++;
  if (points >= 100) checkExcellent();
  if (points > state.schulteHighScore) state.schulteHighScore = points;
  var earn = Math.min(points, state.maxDailyBrainCoins - state.dailyBrainCoinsEarned);
  if (earn > 0) trackDailyStat('points', earn);
  showToast('🔍 除草完成！+' + points + '脑力币🌿');
  updateHeader(); updateAchievements(); checkBadges(); calculateBrainScore(); saveState();
}




// ==============================
// ACHIEVEMENT POPUP
// ==============================
function showAchievementPopup(achievement, rewardMsg) {
  var overlay = document.createElement('div');
  overlay.className = 'achievement-overlay';
  overlay.innerHTML = '<div class="achievement-popup"><div class="achievement-celebration">🎉🎉🎉</div>' +
    '<div class="achievement-cat">' + (achievement.title||'') + '</div>' +
    '<div class="achievement-icon">' + achievement.icon + '</div>' +
    '<div class="achievement-name">🏅 ' + achievement.name + '</div>' +
    '<div class="achievement-desc">' + achievement.desc + '</div>' +
    (rewardMsg ? '<div class="achievement-reward">' + rewardMsg + '</div>' : '') +
    (achievement.certificate ? '<div class="achievement-cert">📜 获得虚拟证书</div>' : '') +
    '<button class="achievement-close-btn">太棒了！</button></div>';
  document.body.appendChild(overlay);
  overlay.querySelector('.achievement-close-btn').addEventListener('click',function(){overlay.remove();});
  overlay.addEventListener('click',function(e){if(e.target===overlay)overlay.remove();});
  setTimeout(function(){if(overlay.parentNode)overlay.remove();},8000);
}
// ==============================
// TOAST
// ==============================
function showToast(msg) {
  let toast = $('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._hide);
  toast._hide = setTimeout(() => { toast.classList.remove('show'); }, 2500);
}

// ==============================
// CLOCK
// ==============================
function startClock() {
  clockInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - state.sessionStart) / 1000);
    $('farm-clock').textContent = '⏱ ' + formatTime(elapsed);
  }, 1000);
}

// ==============================
// STREAK CHECK
// ==============================
// ==============================
// DAILY MISSIONS
// ==============================
function resetDailyMissions() {
  const today = new Date().toDateString();
  const saved = localStorage.getItem('brainfarm_md');
  if (saved !== today) {
    state.dailyMissions = DAILY_MISSIONS; // Fixed 9 missions
    state.missionsCompleted = [];
    state.chestsClaimed = [];
    state.dailyStats = {};
    state.dailyPointsEarned = 0;
    state.dailyBrainCoinsEarned = 0;
    state.makeUpUsed = 0;
    localStorage.setItem('brainfarm_md', today);
    saveState();
  }
}

function renderDailyMissions() {
  var list = $('missions-list');
  if (!list) return;
  var catNames = ['🧠 核心认知训练', '🌾 农场社交互动', '📺 广告福利'];
  var html = '';
  var done = state.missionsCompleted.length || 0;
  var total = state.dailyMissions ? state.dailyMissions.length : 9;

  // ===== Progress bar & chests =====
  html += '<div class="card card-flat" style="margin-bottom:12px">';
  html += '<div class="mission-progress-bar-container" style="height:6px;background:#F0EFEC;border-radius:3px;overflow:hidden;margin-bottom:6px"><div class="mission-progress-fill" style="width:'+(done/total*100)+'%;height:100%;border-radius:3px;transition:width 0.6s ease"></div></div>';
  html += '<div class="flex items-center justify-between" style="margin-bottom:10px">';
  html += '<span class="text-caption">' + done + '/' + total + ' 个任务完成</span>';
  html += '<span class="badge badge-primary">' + Math.round(done/total*100) + '%</span></div>';
  
  // Chests
  html += '<div class="chest-row">';
  [3,6,9].forEach(function(t) {
    var claimed = (state.chestsClaimed||[]).includes(''+t);
    var unlocked = done >= t;
    var c = CHEST_REWARDS[t];
    html += '<div class="chest-item ' + (claimed?'claimed':'') + ' ' + (unlocked&&!claimed?'ready':'locked') + '" data-tier="' + t + '">';
    html += '<div class="chest-icon">' + (claimed?'📦':unlocked?'🎁':'🔒') + '</div>';
    html += '<div class="chest-label">' + c.name + '</div>';
    html += '<div class="chest-reward text-small" style="font-weight:700;color:var(--tier-gold)">+' + c.coins + '</div>';
    if (!claimed && unlocked) html += '<button class="chest-claim-btn btn btn-sm btn-secondary" data-tier="' + t + '" style="padding:4px 12px;font-size:0.65rem">领取</button>';
    html += '</div>';
  });
  html += '</div></div>';
  
  // ===== Missions by category =====
  var allMissions = state.dailyMissions || [];
  for (var ci = 0; ci < 3; ci++) {
    var catMissions = allMissions.filter(function(m){return m.cat === ci+1;});
    if (catMissions.length === 0) continue;
    html += '<div class="mission-category"><div class="cat-header">' + catNames[ci] + '</div>';
    catMissions.forEach(function(m) {
      var completed = state.missionsCompleted.includes(m.id);
      var statusIcon = completed ? '✅' : (m.type==='ad' ? '📺' : '');
      var statusText = completed ? '' : (m.type==='ad' ? '看广告' : '去完成');
      html += '<div class="mission-item ' + (completed?'done':'') + '" data-id="' + m.id + '">';
      html += '<span class="mission-icon">' + m.icon + '</span>';
      html += '<div class="mission-info"><div class="mission-name">' + m.name + '</div><div class="mission-desc">' + m.desc + '</div></div>';
      html += '<div class="mission-reward">+' + m.reward.coins + (m.reward.drops?'💧':'') + '</div>';
      html += '<span class="mission-status">' + (completed ? '✅' : statusText) + '</span>';
      html += '</div>';
    });
    html += '</div>';
  }
  
  // ===== One-click claim all =====
  var claimable = allMissions.filter(function(m){ return state.missionsCompleted.includes(m.id); }).length;
  if (claimable > 0) {
    html += '<button class="btn btn-primary btn-block claim-all-btn" id="claim-all-btn" style="border-radius:12px;padding:14px;font-size:0.9rem;font-weight:700">一键领取全部奖励</button>';
  }
  
  list.innerHTML = html;
  
  // Chest claim buttons
  document.querySelectorAll('.chest-claim-btn').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var tier = parseInt(this.dataset.tier);
      claimChestReward(tier);
    });
  });
  
  // Claim all button
  var claimBtn = $('claim-all-btn');
  if (claimBtn) {
    claimBtn.addEventListener('click', claimAllRewards);
  }
  
  // Update progress text in header
  var pEl = $('missions-progress-text');
  var barEl = $('missions-progress-bar');
  if (pEl) pEl.textContent = done + '/' + total;
  if (barEl) barEl.style.width = Math.min(done/total*100, 100) + '%';
}
// ==============================
// CHEST REWARDS & CLAIM ALL
// ==============================
function claimChestReward(tier) {
  var claimed = (state.chestsClaimed||[]).includes(''+tier);
  var done = state.missionsCompleted.length || 0;
  if (claimed || done < tier) return;
  var c = CHEST_REWARDS[tier];
  if (!c) return;
  
  state.points += c.coins;
  addXP(c.coins / 2);
  if (!state.chestsClaimed) state.chestsClaimed = [];
  state.chestsClaimed.push('' + tier);
  
  var msg = '🎁 开启' + c.name + '！+' + c.coins + '脑力币';
  if (c.extra) msg += '\n额外获得: ' + c.extra;
  showToast(msg);
  
  updateHeader();
  renderDailyMissions();
  saveState();
}

function claimAllRewards() {
  var allMissions = state.dailyMissions || [];
  var totalReward = 0;
  var totalDrops = 0;
  if (!state.missionsClaimed) state.missionsClaimed = [];
  
  allMissions.forEach(function(m) {
    if (state.missionsCompleted.includes(m.id) && !state.missionsClaimed.includes(m.id)) {
      totalReward += m.reward.coins;
      totalDrops += m.reward.drops || 0;
      state.missionsClaimed.push(m.id);
    }
  });
  
  if (totalReward > 0 || totalDrops > 0) {
    state.dailyBrainCoinsEarned = (state.dailyBrainCoinsEarned || 0) + totalReward;
    state.points += totalReward;
    state.sunDrops = (state.sunDrops || 0) + totalDrops;
    addXP(Math.floor(totalReward / 2));
    showToast('🎉 一键领取完毕！+' + totalReward + '脑力币' + (totalDrops ? ' +' + totalDrops + '💧' : ''));
    updateHeader();
    renderDailyMissions();
    saveState();
  } else {
    showToast('没有待领取的奖励');
  }
}


function checkDailyMission(missionId, goal, current) {
  if (state.missionsCompleted.includes(missionId)) return;
  if (current >= goal) {
    state.missionsCompleted.push(missionId);
    // Find mission reward
    var reward = 15 + state.streak * 2; // default
    var found = DAILY_MISSIONS.find(function(m){return m.id === missionId;});
    if (found && found.reward) reward = found.reward.coins;
    
    showToast('🎯 任务完成: ' + (found?found.name:'') + '! 点击"一键领取"获得 +' + reward + '⭐奖励');
    renderDailyMissions();
    updateHeader();
    checkBadges();
    saveState();
  }
}

function trackDailyStat(key, val) {
  if (!state.dailyStats) state.dailyStats = {};
  const today = new Date().toDateString();
  const k = today + '_' + key;
  state.dailyStats[k] = (state.dailyStats[k] || 0) + val;
  
  // Map keys to mission IDs
  var missionMap = {
    'morning_wake': ['memory','attention','nback','schulte'],
    'brain_full': ['memory','attention','nback','schulte'],
    'visit': ['visit'],
    'farm_help': ['steal','water'],
    'ad_fert': ['ad'],
    'ad_shield': ['ad'],
    'ad_lottery': ['ad'],
  };
  
  // Check missions
  (state.dailyMissions||[]).forEach(function(m) {
    if (state.missionsCompleted.includes(m.id)) return;
    
    // morning_wake: any cognitive training
    if (m.id === 'morning_wake') {
      if (['memory','attention','nback','schulte'].includes(key)) {
        checkDailyMission(m.id, 1, 1);
      }
    }
    // brain_full: diverse training count
    else if (m.id === 'brain_full') {
      if (['memory','attention','nback','schulte'].includes(key)) {
        state.dailyStats[today + '_diverse'] = (state.dailyStats[today + '_diverse'] || 0) + 1;
        var diverseTypes = new Set();
        ['memory','attention','nback','schulte'].forEach(function(t){
          if ((state.dailyStats[today + '_' + t]||0) > 0) diverseTypes.add(t);
        });
        checkDailyMission(m.id, 3, diverseTypes.size);
      }
    }
    // shared mission checking for ad-based missions
    else if (['ad_fert','ad_shield','ad_lottery'].includes(m.id)) {
      if (key === 'ad') {
        checkDailyMission(m.id, 1, 1);
      }
    }
    // farm_help: steal + water
    else if (m.id === 'farm_help') {
      if (['steal','water'].includes(key)) {
        var cur = (state.dailyStats[today + '_steal']||0) + (state.dailyStats[today + '_water']||0);
        checkDailyMission(m.id, 5, cur);
      }
    }
    // visit: friend visit count (simplified to farm view visits)
    else if (m.id === 'visit') {
      if (key === 'visit') {
        var cur = state.dailyStats[today + '_visit'] || 0;
        checkDailyMission(m.id, 3, cur);
      }
    }
    // share: click to complete (handled separately)
  });
  
  // Points tracking
  if (key === 'points') {
    state.dailyPointsEarned = (state.dailyPointsEarned || 0) + val;
    state.dailyBrainCoinsEarned = (state.dailyBrainCoinsEarned || 0) + val;
    state.totalCoinsEarned = (state.totalCoinsEarned || 0) + val;
  }
}

function checkStreak() {
  const today = new Date().toDateString();
  if (state.lastLogin !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (state.lastLogin === yesterday) state.streak++;
    else state.streak = 1;
    state.lastLogin = today;
    if (state.streak >= 2) {
      const bonus = Math.min(state.streak * 3, 30);
      state.points += bonus;
      addXP(10 + state.streak);
      showToast('🔥 连续登录 ' + state.streak + ' 天！奖励 +' + bonus + '⭐');
    }
    saveState();
    resetDailyMissions();
  }
  renderDailyMissions();
}

// ==============================
// BUY SEEDS
// ==============================
function buySeeds(cropId, count) {
  const crop = CROPS[cropId];
  if (!crop) return;
  const cost = crop.seedCost * count;
  if (state.points < cost) {
    showToast('积分不够！去农场收获或玩游戏赚积分');
    return;
  }
  state.points -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + count;
  updateHeader();
  renderSeedPanel();
  saveState();
  showToast('购买了 ' + count + ' 个' + crop.name + '种子');
}

// ==============================
// NAVIGATION SETUP
// ==============================
function setupNavigation() {
  qsa('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const viewId = btn.dataset.view;
      switchView(viewId);
      if (viewId === 'farm-view') {
        renderFarm();
        renderSeedPanel();
        toggleSeedPanel(state.selectedTool === 'plant');
        renderDailyMissions();
        // Track farm visit for social missions
        trackDailyStat('visit', 1);
      } else if (viewId === 'memory-view') {
        initMemoryGame();
      } else if (viewId === 'attention-view') {
        switchGameTab('attention');
      } else if (viewId === 'shop-view') {
        renderShop();
      } else if (viewId === 'achievements-view') {
        updateAchievements();
        renderBadges();
        renderAchievements();
        setupAchievementTabs();
        calculateBrainScore();
      }
    });
  });
}

// ==============================
// TOOLBAR SETUP
// ==============================
function setupToolbar() {
  qsa('.tool-btn[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      qsa('.tool-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedTool = btn.dataset.tool;
      toggleSeedPanel(state.selectedTool === 'plant');
    });
  });
  $('visit-neighbor').addEventListener('click', openNeighborModal);
}

// ==============================
// MODALS SETUP
// ==============================
function setupModals() {
  $('neighbor-close').addEventListener('click', closeNeighborModal);
  $('neighbor-back').addEventListener('click', renderNeighborList);
  $('neighbor-modal').addEventListener('click', e => {
    if (e.target === $('neighbor-modal')) closeNeighborModal();
  });
  var ab = $('watch-ad-btn');
  if (ab) ab.addEventListener('click', function(){openAdModal('bonus');});
  document.querySelectorAll('[data-ad-type]').forEach(function(b){
    b.addEventListener('click', function(){openAdModal(this.dataset.adType);});
  });
  $('ad-close').addEventListener('click', closeAdModal);
  $('ad-modal').addEventListener('click', e => {
    if (e.target === $('ad-modal')) closeAdModal();
  });
  $('reward-close').addEventListener('click', closeRewardModal);
  $('reward-claim-btn').addEventListener('click', claimReward);
  $('reward-modal').addEventListener('click', e => {
    if (e.target === $('reward-modal')) closeRewardModal();
  });
}

// ==============================
// GAME BUTTONS
// ==============================
function switchGameTab(game) {
  // Hide all panels
  document.querySelectorAll('.game-panel, .card[id$="-panel"]').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.pill[data-game]').forEach(t => t.classList.remove('pill-active'));
  document.querySelectorAll('.game-tab').forEach(t => t.classList.remove('active'));
  // Show selected panel
  var panel = document.getElementById(game + '-panel');
  if (!panel) panel = document.getElementById(game + '-game');
  if (panel) panel.style.display = '';
  var tab = document.querySelector('.pill[data-game="' + game + '"]');
  if (tab) tab.classList.add('pill-active');
}

function setupGameButtons() {
  // Game tab switching
  document.querySelectorAll('.pill[data-game], .game-tab').forEach(function(tab) {
    tab.addEventListener('click', function() {
      switchGameTab(this.dataset.game);
    });
  });

  $('memory-start').addEventListener('click', startMemoryGame);
  $('attention-start').addEventListener('click', startAttentionGame);
  $('nback-start').addEventListener('click', startNbackGame);
  $('schulte-start').addEventListener('click', startSchulteGame);
  // Share mission - complete by clicking
  document.addEventListener('click', function(e) {
    var t = e.target;
    if (t.classList.contains('mission-item') && !t.classList.contains('done')) {
      var id = t.dataset.id;
      if (id === 'share') {
        trackDailyStat('share', 1);
        checkDailyMission('share', 1, 1);
        showToast('📤 已分享！+30脑力币');
      } else if (id === 'excellent') {
        checkExcellent();
      }
    }
  });
  // N-Back match buttons
  var nok = $('nback-match');
  var nno = $('nback-nomatch');
  if (nok) nok.addEventListener('click', () => nbackAnswer(true));
  if (nno) nno.addEventListener('click', () => nbackAnswer(false));
}


// ==============================
// KEYBOARD: R = speed up crops
// ==============================
document.addEventListener('keydown', e => {
  if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) {
    const now = Date.now();
    state.plots.forEach(plot => {
      if (plot.crop && plot.plantedAt) {
        const crop = CROPS[plot.crop];
        plot.plantedAt = now - crop.growTime * 1000 - 1000;
      }
    });
    renderFarm();
    saveState();
    showToast('🌱 所有作物已催熟！（演示模式）');
  }
});

// Long 3-finger press to reset
let resetTimer = null;
document.addEventListener('touchstart', e => {
  if (e.touches.length >= 3) {
    resetTimer = setTimeout(() => {
      if (confirm('重置所有数据？')) resetState();
    }, 3000);
  }
});
document.addEventListener('touchend', () => {
  if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
});

// ==============================
// INIT
// ==============================
function init() {
  loadState();
  checkStreak();
  renderDailyMissions();
  renderFarm();
  renderSeedPanel();
  renderBadges();
  updateHeader();
  updateAchievements();
  initMemoryGame();
  renderShop();
  setupNavigation();
  setupToolbar();
  setupModals();
  setupGameButtons();
  toggleSeedPanel(state.selectedTool === "plant");
  calculateBrainScore();
  growInterval = setInterval(tickGrowth, 2000);
  startClock();
  setTimeout(() => {
    showToast('📋 每日任务已更新！完成9个任务领大奖');
  }, 1500);
}

document.addEventListener('DOMContentLoaded', init);


// ==============================
// ACHIEVEMENT CHECKER
// ==============================
function checkAchievements() {
  if (!state.achievementsClaimed) state.achievementsClaimed = [];
  var newly = [];
  ACHIEVEMENTS.forEach(function(a){
    if (!state.achievementsClaimed.includes(a.id) && a.check(state)) {
      state.achievementsClaimed.push(a.id);
      newly.push(a);
    }
  });
  newly.forEach(function(a){
    var msg = a.reward ? '+'+a.reward+'脑力币' : '';
    if (a.reward) { state.points += a.reward; addXP(Math.floor(a.reward/2)); }
    showAchievementPopup(a, msg);
  });
  if (newly.length) { updateHeader(); saveState(); renderAchievements(); }
}

function renderAchievements() {
  var grid = document.getElementById('badge-grid');
  if (!grid) return;
  var claimed = new Set(state.achievementsClaimed||[]);
  var filter = window._achFilter || 'all';
  var html = '';
  ACHIEVEMENTS.forEach(function(a){
    if (filter !== 'all' && a.cat !== filter) return;
    var has = claimed.has(a.id);
    var progress = a.progress ? a.progress(state) : (has?1:0);
    var maxV = a.max||1;
    var pct = Math.min(progress/maxV*100,100);
    var remain = maxV - progress;
    var cls = has ? 'earned' : (progress > 0 ? 'in-progress' : 'locked');
    html += '<div class="ach-card ' + cls + '" data-id="' + a.id + '">';
    html += '<span class="ach-card-badge">' + (has?'':'') + '</span>';
    html += '<div class="ach-card-inner">';
    var geoIcon = a.geo || 'circle';
    html += '<div class="geo-icon geo-' + geoIcon + '" data-status="' + (has?'earned':'locked') + '"><div class="geo-shape"></div></div>';
    html += '<div class="ach-card-name">' + (has?a.name:'???') + '</div>';
    html += '<div class="ach-card-desc">' + (has?a.desc:(a.progress?'继续完成训练以解锁此成就':'完成指定任务以解锁此成就')) + '</div>';
    if (a.progress) {
      html += '<div class="ach-card-progress"><div class="ach-progress-track"><div class="ach-progress-fill ' + (has?'earned':'partial') + '" style="width:'+pct+'%"></div></div></div>';
      html += '<div class="ach-progress-text">' + (has?'已完成！':(remain>0?'还需'+remain+'次':'即将完成')) + '</div>';
    }
    if (a.reward) html += '<div class="ach-card-reward">+'+a.reward+'脑力币</div>';
    html += '</div>';
    if (has) {
      html += '<div class="ach-card-footer"><button class="ach-share-card-btn" data-id="'+a.id+'">分享</button><button class="ach-claim-card-btn" data-id="'+a.id+'">领取奖励</button></div>';
    }
    html += '</div>';
  });
  if (!html) html = '<div style="text-align:center;padding:30px;color:#95A5B5;font-size:1rem">🏅 该分类暂无成就</div>';
  grid.innerHTML = '<div class="ach-grid">' + html + '</div>';
  
  // Card click handlers
  grid.querySelectorAll('.ach-claim-card-btn').forEach(function(b){
    b.addEventListener('click', function(e){ e.stopPropagation(); showToast('🎁 奖励已领取！'); });
  });
  grid.querySelectorAll('.ach-share-card-btn').forEach(function(b){
    b.addEventListener('click', function(e){ e.stopPropagation(); showToast('📤 已复制分享链接！'); });
  });
}

// Category tab setup
function setupAchievementTabs() {
  var cats = document.getElementById('ach-categories');
  if (!cats) return;
  cats.querySelectorAll('.ach-cat-btn').forEach(function(b){
    b.addEventListener('click', function(){
      cats.querySelectorAll('.ach-cat-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active');
      window._achFilter = this.dataset.cat;
      renderAchievements();
    });
  });
}