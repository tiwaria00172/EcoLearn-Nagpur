import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/* ─── TREE SPECIES ──────────────────────────────────────── */
const TREES = [
  { id: 'shrub',    name: 'Shrub',           emoji: '🌿', cost: 10,  co2PerSec: 0.2,  unlockCO2: 0,    color: '#86efac', border: '#22c55e' },
  { id: 'pine',     name: 'Pine Tree',       emoji: '🌲', cost: 40,  co2PerSec: 0.8,  unlockCO2: 0,    color: '#6ee7b7', border: '#10b981' },
  { id: 'willow',   name: 'Willow Tree',     emoji: '🪻', cost: 80,  co2PerSec: 1.5,  unlockCO2: 0,    color: '#bbf7d0', border: '#16a34a' },
  { id: 'oak',      name: 'Oak Tree',        emoji: '🌳', cost: 150, co2PerSec: 2.5,  unlockCO2: 0,    color: '#a7f3d0', border: '#059669' },
  { id: 'cherry',   name: 'Cherry Blossom',  emoji: '🌸', cost: 250, co2PerSec: 3.5,  unlockCO2: 0,    color: '#fbcfe8', border: '#ec4899' },
  { id: 'bamboo',   name: 'Bamboo',          emoji: '🎋', cost: 350, co2PerSec: 5.0,  unlockCO2: 0,    color: '#bef264', border: '#65a30d' },
  { id: 'cactus',   name: 'Desert Cactus',   emoji: '🌵', cost: 500, co2PerSec: 7.0,  unlockCO2: 0,    color: '#d9f99d', border: '#84cc16' },
  { id: 'tropical', name: 'Tropical Tree',   emoji: '🌴', cost: 800, co2PerSec: 10.0, unlockCO2: 0,    color: '#fde68a', border: '#d97706' },
  { id: 'mangrove', name: 'Mangrove',        emoji: '🏝️', cost: 1200,co2PerSec: 15.0, unlockCO2: 0,    color: '#99f6e4', border: '#14b8a6' },
  { id: 'redwood',  name: 'Giant Redwood',   emoji: '🏔️', cost: 2000,co2PerSec: 25.0, unlockCO2: 0,    color: '#fecaca', border: '#b91c1c' },
];

/* ─── UPGRADES ──────────────────────────────────────────── */
const UPGRADES = [
  { id: 'autowater',  name: 'Auto-Watering',    emoji: '💧', desc: 'Auto-water 1 tree every 5s',       cost: 100,  effect: 'autoGrow' },
  { id: 'well',       name: 'Deep Well',         emoji: '🪣', desc: 'Max water +5, faster regen',       cost: 150,  effect: 'moreWater' },
  { id: 'fertilizer', name: 'Fertilizer',        emoji: '🧪', desc: '2× growth per water click',       cost: 200,  effect: 'speedGrow' },
  { id: 'mulch',      name: 'Mulch Beds',        emoji: '🧱', desc: 'Trees need 20% less water to grow', cost: 200,  effect: 'mulch' },
  { id: 'beehive',    name: 'Bee Hive',          emoji: '🐝', desc: 'All trees produce +30% CO₂',      cost: 250,  effect: 'beehive' },
  { id: 'solar',      name: 'Solar Nursery',     emoji: '☀️', desc: 'Halves planting cost',             cost: 300,  effect: 'cheapPlant' },
  { id: 'greenhouse', name: 'Greenhouse',        emoji: '🏡', desc: 'Trees unaffected by bad weather',  cost: 350,  effect: 'greenhouse' },
  { id: 'shield',     name: 'Tree Shield',       emoji: '🛡️', desc: 'Auto-defend against threats',     cost: 400,  effect: 'autoDefend' },
  { id: 'ranger',     name: 'Forest Ranger',     emoji: '🧑‍🌾', desc: 'Auto-plants trees every 15s',    cost: 500,  effect: 'autoPlant' },
];

/* ─── ECO FACTS ─────────────────────────────────────────── */
const ECO_FACTS = [
  'A single mature tree absorbs about 22 kg of CO₂ per year 🌳',
  'Trees release oxygen — one big tree can supply a day\'s oxygen for 4 people 💨',
  'The Amazon Rainforest produces 20% of the world\'s oxygen 🌎',
  'Deforestation accounts for roughly 10% of global CO₂ emissions 🏭',
  'Planting 1 trillion trees could capture 25% of annual CO₂ emissions 🌲',
  'Urban trees reduce air temperature by up to 5°C, cutting heat waves 🌡️',
  'Mangrove forests absorb 4× more CO₂ than rainforests per hectare 🌊',
  'Trees filter air pollution: a single tree removes ~10 kg of pollutants/year 🍃',
  'Bamboo grows up to 91 cm per day — the fastest growing plant on Earth 🎋',
  'A forest the size of a football field produces enough O₂ for 18 people daily ⚽',
  'Tree roots prevent soil erosion, protecting farmland and rivers 🏞️',
  'One hectare of forest can absorb the CO₂ from 100 cars per year 🚗',
];

/* ─── PLEDGE MILESTONES ─────────────────────────────────── */
const PLEDGE_MILESTONES = [
  { co2: 100,  title: '🌱 Seedling Hero!',   msg: 'Your virtual forest just absorbed 100 kg CO₂! That\'s like planting 5 real trees. Ready to plant one for real?' },
  { co2: 500,  title: '🌿 Green Guardian!',   msg: 'You\'ve absorbed 500 kg CO₂! Your forest is making a real difference. Pledge to plant a tree in your neighborhood!' },
  { co2: 1000, title: '🌳 Forest Champion!',  msg: '1,000 kg CO₂ absorbed! You\'re a true eco-warrior. Make it real — plant a tree this weekend!' },
  { co2: 2500, title: '🌍 Planet Protector!',  msg: '2,500 kg CO₂! Your virtual forest is massive. Imagine if every student planted just one real tree!' },
  { co2: 5000, title: '🏆 Eco Legend!',        msg: '5,000 kg CO₂ absorbed! You\'ve made a legendary impact. Keep the momentum — organize a tree planting event!' },
];

/* ─── REAL-LIFE TIPS ────────────────────────────────────── */
const PLANTING_TIPS = [
  { icon: '📍', title: 'Start Local', text: 'Plant in your school garden, backyard, or a community park.' },
  { icon: '🌱', title: 'Choose Native Species', text: 'Native trees support local wildlife and thrive without extra care.' },
  { icon: '💧', title: 'Water Regularly', text: 'Young trees need watering for the first 2 years until roots establish.' },
  { icon: '🤝', title: 'Join a Drive', text: 'Look for local tree-planting drives by NGOs or your school eco-club.' },
  { icon: '📸', title: 'Share Your Impact', text: 'Take photos of your planted trees and inspire friends to join!' },
];

/* ─── WEATHER SYSTEM ────────────────────────────────────── */
const WEATHERS = [
  { id: 'sunny',   emoji: '☀️', label: 'Sunny',       color: '#fbbf24', waterRegen: 0.08,  growBonus: 1,   duration: 20 },
  { id: 'rainy',   emoji: '🌧️', label: 'Rainy',       color: '#60a5fa', waterRegen: 0.5,   growBonus: 1.5, duration: 12 },
  { id: 'stormy',  emoji: '⛈️', label: 'Stormy',      color: '#a78bfa', waterRegen: 0.8,   growBonus: 2,   duration: 8 },
  { id: 'drought', emoji: '🏜️', label: 'Drought!',    color: '#f97316', waterRegen: -0.03, growBonus: 0.3, duration: 12 },
  { id: 'hot',     emoji: '🔥', label: 'Heat Wave!',  color: '#ef4444', waterRegen: -0.02, growBonus: 0.5, duration: 10 },
  { id: 'windy',   emoji: '💨', label: 'Windy',       color: '#94a3b8', waterRegen: 0.06,  growBonus: 0.8, duration: 10 },
];

/* ─── THREATS ───────────────────────────────────────────── */
const THREAT_TYPES = [
  { id: 'pest',   emoji: '🐛', label: 'Pest Attack!',    color: '#ef4444', msg: 'Click infected trees to save them!' },
  { id: 'fire',   emoji: '🔥', label: 'Wildfire Risk!',   color: '#f97316', msg: 'Click burning trees before they die!' },
  { id: 'storm',  emoji: '🌪️', label: 'Strong Winds!',   color: '#8b5cf6', msg: 'Click shaking trees to protect them!' },
];

/* ─── GROWTH STAGES ─────────────────────────────────────── */
const STAGES = ['seed', 'sprout', 'sapling', 'full'];
const STAGE_EMOJI = { seed: '🟤', sprout: '🌱', sapling: '🪴', full: null };
const STAGE_LABEL = { seed: 'Seed', sprout: 'Sprout', sapling: 'Sapling', full: 'Mature' };
const GROWTH_NEEDED = { seed: 20, sprout: 40, sapling: 65 }; // water points needed per stage

/* ─── ACHIEVEMENTS ──────────────────────────────────────── */
const ACHIEVEMENTS = [
  { id: 'first_seed',   emoji: '🌱', title: 'First Seed',      desc: 'Plant your first tree',          check: (s) => s.forest.length >= 1,   reward: 20 },
  { id: 'small_grove',  emoji: '🌲', title: 'Small Grove',     desc: 'Grow a grove of 5 trees',        check: (s) => s.forest.length >= 5,   reward: 50 },
  { id: 'mini_forest',  emoji: '🌳', title: 'Mini Forest',     desc: 'Plant 15 trees',                 check: (s) => s.forest.length >= 15,  reward: 100 },
  { id: 'rain_dancer',  emoji: '🌧️', title: 'Rain Dancer',     desc: 'Use Rain Dance 3 times',         check: (s) => s.rainDances >= 3,      reward: 75 },
  { id: 'defender',     emoji: '🛡️', title: 'Tree Defender',   desc: 'Save 10 threatened trees',       check: (s) => s.treesSaved >= 10,     reward: 80 },
  { id: 'carbon_hero',  emoji: '🏆', title: 'Carbon Hero',     desc: 'Absorb 1,000 kg CO₂',            check: (s) => s.totalCO2 >= 1000,     reward: 150 },
  { id: 'combo_king',   emoji: '⚡', title: 'Combo King',      desc: 'Reach a 10× combo',              check: (s) => s.maxCombo >= 10,       reward: 60 },
  { id: 'collector',    emoji: '🌴', title: 'Tree Collector',  desc: 'Own all 10 tree species',         check: (s) => new Set(s.forest.map(t => t.treeId)).size >= 10, reward: 200 },
];

/* ─── BONUS EVENTS ──────────────────────────────────────── */
const BONUS_EVENTS = [
  { id: 'rainbow',   emoji: '🌈', label: 'Rainbow Blessing!',     msg: '+50 coins!',                      effect: 'coins',   value: 50 },
  { id: 'butterfly', emoji: '🦋', label: 'Butterfly Migration!',   msg: 'CO₂ absorption boosted for 10s!', effect: 'co2boost', value: 10 },
  { id: 'harvest',   emoji: '🍂', label: 'Autumn Harvest!',        msg: '2 random trees advance a stage!', effect: 'advance',  value: 2 },
];

/* ═══════════════════════════════════════════════════════════ */
/*                     MAIN COMPONENT                        */
/* ═══════════════════════════════════════════════════════════ */
const TreeClickerGame = () => {
  const navigate = useNavigate();
  const { user, addPoints } = useAuth();

  /* ── core state ── */
  const [coins, setCoins]             = useState(50);
  const [totalCO2, setTotalCO2]       = useState(0);
  const [forest, setForest]           = useState([]); // [{treeId, stage, waterPoints, id, threatened, threatType}]
  const [upgrades, setUpgrades]       = useState([]);
  const [selectedTree, setSelectedTree] = useState('shrub');

  /* ── water system ── */
  const [water, setWater]             = useState(10);
  const [maxWater, setMaxWater]       = useState(10);
  const [waterCooldown, setWaterCooldown] = useState(0); // ms remaining before next water click allowed

  /* ── weather ── */
  const [weather, setWeather]         = useState(WEATHERS[0]);
  const [weatherTimer, setWeatherTimer] = useState(20);

  /* ── threats ── */
  const [activeThreat, setActiveThreat] = useState(null);
  const [threatTimer, setThreatTimer]   = useState(0);

  /* ── engagement ── */
  const [combo, setCombo]             = useState(0);
  const [comboTimer, setComboTimer]   = useState(0);
  const [particles, setParticles]     = useState([]);
  const [screenShake, setScreenShake] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const seenMilestonesRef             = useRef(new Set());

  /* ── facts & pledges ── */
  const [factIdx, setFactIdx]         = useState(0);
  const [pledgeCount, setPledgeCount] = useState(0);
  const [showPledge, setShowPledge]   = useState(null);
  const [showTips, setShowTips]       = useState(false);
  const [gameOver, setGameOver]       = useState(false);

  /* ── achievements & new features ── */
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [rainDances, setRainDances]   = useState(0);
  const [treesSaved, setTreesSaved]   = useState(0);
  const [maxCombo, setMaxCombo]       = useState(0);
  const [co2BoostTimer, setCo2BoostTimer] = useState(0);
  const [showAchievements, setShowAchievements] = useState(false);

  const tickRef = useRef(null);
  const nextTreeId = useRef(1);
  const nextParticleId = useRef(1);

  const hasUpgrade = (id) => upgrades.includes(id);
  const costMultiplier = hasUpgrade('solar') ? 0.5 : 1;
  const growMultiplier = hasUpgrade('fertilizer') ? 2 : 1;
  const baseMaxWater = hasUpgrade('well') ? 15 : 10;
  const baseWaterRegen = hasUpgrade('well') ? 0.12 : 0.05;
  const mulchMultiplier = hasUpgrade('mulch') ? 0.8 : 1;
  const co2BonusMultiplier = hasUpgrade('beehive') ? 1.3 : 1;
  const greenhouseActive = hasUpgrade('greenhouse');

  /* ── derived ── */
  const matureTrees = forest.filter(t => t.stage === 'full');
  const totalCO2PerSec = matureTrees.reduce((sum, t) => {
    const spec = TREES.find(s => s.id === t.treeId);
    return sum + (spec ? spec.co2PerSec * co2BonusMultiplier : 0);
  }, 0);
  const coinsPerSec = matureTrees.length * 2;

  /* ─── HELPER: spawn particles ─────────────────────────── */
  const spawnParticles = (x, y, emoji, count = 5) => {
    const newP = Array.from({ length: count }, () => ({
      id: nextParticleId.current++,
      x: x + (Math.random() - 0.5) * 60,
      y: y + (Math.random() - 0.5) * 40,
      emoji,
      dx: (Math.random() - 0.5) * 80,
      dy: -(Math.random() * 60 + 20),
    }));
    setParticles(prev => [...prev, ...newP]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newP.find(np => np.id === p.id)));
    }, 1000);
  };

  /* ─── HELPER: push notification ───────────────────────── */
  const pushNotif = (msg, color = '#22c55e') => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { id, msg, color }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000);
  };

  /* ═══════ GAME TICK (1 second) ═══════ */
  useEffect(() => {
    if (gameOver) return;
    tickRef.current = setInterval(() => {
      // 1. passive CO₂ + coins (with boost if active)
      const co2Mult = co2BoostTimer > 0 ? 2 : 1;
      setTotalCO2(prev => prev + totalCO2PerSec * co2Mult);
      setCoins(prev => prev + coinsPerSec);
      setCo2BoostTimer(prev => Math.max(0, prev - 1));

      // 2. water regen (weather is the main driver now)
      setWater(prev => {
        const regen = baseWaterRegen + weather.waterRegen;
        return Math.max(0, Math.min(prev + regen, baseMaxWater));
      });

      // 3. weather countdown
      setWeatherTimer(prev => {
        if (prev <= 1) {
          // pick new weather
          const roll = Math.random();
          let newWeather;
          if (roll < 0.30) newWeather = WEATHERS[0]; // sunny
          else if (roll < 0.48) newWeather = WEATHERS[1]; // rainy
          else if (roll < 0.56) newWeather = WEATHERS[2]; // stormy
          else if (roll < 0.68) newWeather = WEATHERS[3]; // drought
          else if (roll < 0.80) newWeather = WEATHERS[4]; // heat wave
          else newWeather = WEATHERS[5]; // windy
          setWeather(newWeather);
          return newWeather.duration;
        }
        return prev - 1;
      });

      // 4. combo decay
      setComboTimer(prev => {
        if (prev <= 0) { setCombo(0); return 0; }
        return prev - 1;
      });

      // 5. water cooldown tick (reduce by 1000ms)
      setWaterCooldown(prev => Math.max(0, prev - 1000));

      // 6. threat timer
      setThreatTimer(prev => {
        if (prev <= 0) return 0;
        if (prev === 1) {
          // threat expired = damage undefended trees
          setForest(f => f.map(t => {
            if (t.threatened) {
              return { ...t, threatened: false, threatType: null, waterPoints: Math.max(0, t.waterPoints - 8) };
            }
            return t;
          }));
          setActiveThreat(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(tickRef.current);
  }, [totalCO2PerSec, coinsPerSec, weather, gameOver, baseMaxWater, baseWaterRegen, co2BoostTimer]);

  /* ═══════ ACHIEVEMENTS CHECKER ═══════ */
  useEffect(() => {
    if (gameOver) return;
    const state = { forest, rainDances, treesSaved, totalCO2, maxCombo };
    ACHIEVEMENTS.forEach(ach => {
      if (!unlockedAchievements.includes(ach.id) && ach.check(state)) {
        setUnlockedAchievements(prev => [...prev, ach.id]);
        setCoins(prev => prev + ach.reward);
        pushNotif(`🏆 Achievement Unlocked: ${ach.title}! +${ach.reward} coins`, '#eab308');
        setScreenShake(true);
        setTimeout(() => setScreenShake(false), 500);
      }
    });
  }, [forest, rainDances, treesSaved, totalCO2, maxCombo, unlockedAchievements, gameOver]);

  /* ═══════ MAX COMBO TRACKER ═══════ */
  useEffect(() => {
    if (combo > maxCombo) setMaxCombo(combo);
  }, [combo, maxCombo]);

  /* ═══════ RANDOM BONUS EVENT SPAWNER ═══════ */
  useEffect(() => {
    if (gameOver) return;
    const eventIv = setInterval(() => {
      if (Math.random() > 0.15) return; // 15% chance every 20s
      
      const evt = BONUS_EVENTS[Math.floor(Math.random() * BONUS_EVENTS.length)];
      pushNotif(`✨ ${evt.emoji} ${evt.label} ${evt.msg}`, '#a855f7');
      
      if (evt.effect === 'coins') {
        setCoins(prev => prev + evt.value);
      } else if (evt.effect === 'co2boost') {
        setCo2BoostTimer(evt.value);
      } else if (evt.effect === 'advance') {
        setForest(prev => {
          let growableIds = prev.filter(t => t.stage !== 'full').map(t => t.id);
          if (growableIds.length === 0) return prev;
          
          let targetsToAdvance = [];
          for (let i = 0; i < Math.min(evt.value, growableIds.length); i++) {
            const randIdx = Math.floor(Math.random() * growableIds.length);
            targetsToAdvance.push(growableIds[randIdx]);
            growableIds.splice(randIdx, 1); // Remove to prevent double-picking the same tree
          }

          return prev.map(t => {
            if (targetsToAdvance.includes(t.id)) {
              const stageIdx = STAGES.indexOf(t.stage);
              const newStage = STAGES[stageIdx + 1];
              if (newStage === 'full') {
                const spec = TREES.find(s => s.id === t.treeId);
                pushNotif(`🌳 ${spec?.name} is grown by Autumn Harvest!`, '#22c55e');
              }
              return { ...t, stage: newStage, waterPoints: 0 };
            }
            return t;
          });
        });
      }
    }, 20000);
    return () => clearInterval(eventIv);
  }, [gameOver]);

  /* ═══════ RANDOM THREAT SPAWNER ═══════ */
  useEffect(() => {
    if (gameOver) return;
    const threatIv = setInterval(() => {
      if (activeThreat || forest.length < 3) return;
      if (Math.random() > 0.3) return; // 30% chance every 12s

      const threat = THREAT_TYPES[Math.floor(Math.random() * THREAT_TYPES.length)];
      const threatenCount = Math.min(Math.ceil(forest.length * 0.3), 5);
      const indices = [];
      const available = forest.map((_, i) => i).filter(i => !forest[i].threatened);
      for (let i = 0; i < threatenCount && available.length > 0; i++) {
        const pick = Math.floor(Math.random() * available.length);
        indices.push(available[pick]);
        available.splice(pick, 1);
      }

      if (indices.length === 0) return;

      setForest(prev => prev.map((t, i) =>
        indices.includes(i) ? { ...t, threatened: true, threatType: threat.id } : t
      ));
      setActiveThreat(threat);
      setThreatTimer(8);
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 500);
      pushNotif(`${threat.emoji} ${threat.label} ${threat.msg}`, threat.color);
    }, 12000);

    return () => clearInterval(threatIv);
  }, [forest, activeThreat, gameOver]);

  /* ═══════ AUTO-PLANT (ranger upgrade) ═══════ */
  useEffect(() => {
    if (!hasUpgrade('ranger') || gameOver) return;
    const iv = setInterval(() => {
      const spec = TREES.find(t => t.id === selectedTree);
      if (!spec) return;
      const actualCost = Math.floor(spec.cost * costMultiplier);
      setCoins(prev => {
        if (prev < actualCost) return prev;
        setForest(f => [...f, { treeId: spec.id, stage: 'seed', waterPoints: 0, id: nextTreeId.current++, threatened: false, threatType: null }]);
        pushNotif(`🧑‍🌾 Ranger planted a ${spec.emoji} ${spec.name}!`);
        return prev - actualCost;
      });
    }, 15000);
    return () => clearInterval(iv);
  }, [upgrades, selectedTree, costMultiplier, gameOver]);

  /* ═══════ AUTO-WATER (upgrade) ═══════ */
  useEffect(() => {
    if (!hasUpgrade('autowater') || gameOver) return;
    const iv = setInterval(() => {
      setForest(prev => {
        const growable = prev.filter(t => t.stage !== 'full' && !t.threatened);
        if (growable.length === 0) return prev;
        const target = growable[Math.floor(Math.random() * growable.length)];
        return prev.map(t => {
          if (t.id !== target.id) return t;
          const effectiveGrowBonus = greenhouseActive ? Math.max(weather.growBonus, 1) : weather.growBonus;
          const bonus = 2 * growMultiplier * effectiveGrowBonus;
          const newWP = t.waterPoints + bonus;
          const needed = Math.floor((GROWTH_NEEDED[t.stage] || 999) * mulchMultiplier);
          if (newWP >= needed) {
            const stageIdx = STAGES.indexOf(t.stage);
            return { ...t, stage: STAGES[stageIdx + 1], waterPoints: 0 };
          }
          return { ...t, waterPoints: newWP };
        });
      });
    }, 5000);
    return () => clearInterval(iv);
  }, [upgrades, growMultiplier, weather, gameOver]);

  /* ═══════ AUTO-DEFEND (shield upgrade) ═══════ */
  useEffect(() => {
    if (!hasUpgrade('shield') || gameOver) return;
    const iv = setInterval(() => {
      setForest(prev => {
        const threatened = prev.filter(t => t.threatened);
        if (threatened.length === 0) return prev;
        const target = threatened[0];
        return prev.map(t => t.id === target.id ? { ...t, threatened: false, threatType: null } : t);
      });
    }, 2000);
    return () => clearInterval(iv);
  }, [upgrades, gameOver]);

  /* ═══════ ECO FACT ROTATION (8s) ═══════ */
  useEffect(() => {
    const factTimer = setInterval(() => {
      setFactIdx(prev => (prev + 1) % ECO_FACTS.length);
    }, 8000);
    return () => clearInterval(factTimer);
  }, []);

  /* ═══════ MILESTONE CHECK ═══════ */
  useEffect(() => {
    if (showPledge) return; // Prevent checking while a modal is already open
    for (const m of PLEDGE_MILESTONES) {
      if (totalCO2 >= m.co2 && !seenMilestonesRef.current.has(m.co2)) {
        seenMilestonesRef.current.add(m.co2);
        setShowPledge(m);
        break;
      }
    }
  }, [totalCO2, showPledge]);

  /* ═══════ MAX WATER SYNC ═══════ */
  useEffect(() => {
    setMaxWater(baseMaxWater);
  }, [baseMaxWater]);

  /* ═══════════════════════════════════════════════════════ */
  /*                        ACTIONS                         */
  /* ═══════════════════════════════════════════════════════ */

  const plantTree = () => {
    const spec = TREES.find(t => t.id === selectedTree);
    if (!spec) return;
    const actualCost = Math.floor(spec.cost * costMultiplier);
    if (coins < actualCost) return;
    setCoins(prev => prev - actualCost);
    setForest(prev => [...prev, { treeId: spec.id, stage: 'seed', waterPoints: 0, id: nextTreeId.current++, threatened: false, threatType: null }]);
    pushNotif(`🌱 Planted a ${spec.name}!`);
  };

  /* Click a tree to water it (costs 1 water, has cooldown) */
  const waterTree = (treeId, e) => {
    if (waterCooldown > 0 || water < 1) return;

    const tree = forest.find(t => t.id === treeId);
    if (!tree || tree.stage === 'full') return;

    // If threatened, clicking saves it instead
    if (tree.threatened) {
      defendTree(treeId, e);
      return;
    }

    setWater(prev => prev - 1);
    setWaterCooldown(800); // 800ms cooldown between waters
    setTimeout(() => setWaterCooldown(0), 800);

    // combo
    const newCombo = combo + 1;
    setCombo(newCombo);
    setComboTimer(3);
    const comboMultiplier = 1 + Math.min(newCombo * 0.1, 1.0); // max 2x at combo 10

    const effectiveGrowBonus = greenhouseActive ? Math.max(weather.growBonus, 1) : weather.growBonus;
    const bonus = 1 * growMultiplier * effectiveGrowBonus * comboMultiplier;

    setForest(prev => prev.map(t => {
      if (t.id !== treeId) return t;
      const newWP = t.waterPoints + bonus;
      const needed = Math.floor((GROWTH_NEEDED[t.stage] || 999) * mulchMultiplier);
      if (newWP >= needed) {
        const stageIdx = STAGES.indexOf(t.stage);
        const newStage = STAGES[stageIdx + 1];
        if (newStage === 'full') {
          const spec = TREES.find(s => s.id === t.treeId);
          pushNotif(`🌳 ${spec?.name} is fully grown! +${spec?.co2PerSec} CO₂/s`, '#22c55e');
        }
        return { ...t, stage: newStage, waterPoints: 0 };
      }
      return { ...t, waterPoints: newWP };
    }));

    // particles
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, '💧', 3 + Math.min(newCombo, 5));
    }
  };

  /* Click a threatened tree to save it */
  const defendTree = (treeId, e) => {
    setForest(prev => prev.map(t =>
      t.id === treeId ? { ...t, threatened: false, threatType: null } : t
    ));
    setCoins(prev => prev + 15); // reward for defending
    setTreesSaved(prev => prev + 1);
    const newCombo = combo + 1;
    setCombo(newCombo);
    setComboTimer(3);
    pushNotif(`🛡️ Tree saved! +15 coins`, '#3b82f6');

    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, '✨', 6);
    }

    // check if all threats cleared
    const remaining = forest.filter(t => t.id !== treeId && t.threatened);
    if (remaining.length === 0) {
      setActiveThreat(null);
      setThreatTimer(0);
      pushNotif('🎉 All threats cleared! Bonus +25 coins', '#a855f7');
      setCoins(prev => prev + 25);
    }
  };

  const buyUpgrade = (upg) => {
    if (coins < upg.cost || hasUpgrade(upg.id)) return;
    setCoins(prev => prev - upg.cost);
    setUpgrades(prev => [...prev, upg.id]);
    pushNotif(`⬆️ Unlocked ${upg.name}!`, '#a855f7');
  };

  const triggerRainDance = () => {
    if (coins < 100 || weather.id === 'rainy' || weather.id === 'stormy') return;
    setCoins(prev => prev - 100);
    setRainDances(prev => prev + 1);
    setWeather(WEATHERS[1]); // rainy
    setWeatherTimer(15); // force 15s of rain
    pushNotif('🌧️ Rain Dance successful! Rain for 15s!', '#3b82f6');
    spawnParticles(window.innerWidth / 2, window.innerHeight / 2, '💧', 15);
  };

  const finishGame = useCallback(() => {
    clearInterval(tickRef.current);
    setGameOver(true);
    const pts = Math.round(totalCO2 * 0.5) + (pledgeCount * 50) + (combo * 5);
    addPoints(pts);
  }, [totalCO2, pledgeCount, combo, addPoints]);

  const acceptPledge = () => {
    setPledgeCount(prev => prev + 1);
    setShowPledge(null);
    pushNotif('🌱 Pledge recorded! +50 bonus points', '#22c55e');
  };

  /* ═══════════════════════ RENDER ═══════════════════════ */

  const selectedSpec = TREES.find(t => t.id === selectedTree);
  const waterPercent = Math.round((water / maxWater) * 100);

  /* ── GAME OVER SCREEN ── */
  if (gameOver) {
    const pts = Math.round(totalCO2 * 0.5) + (pledgeCount * 50);
    return (
      <div className="page-bg min-h-screen flex items-center justify-center px-4">
        <div className="relative z-10 glass-card p-10 max-w-lg w-full text-center fade-in-up">
          <div className="text-6xl mb-3 tree-bounce">🌳</div>
          <h2 className="text-3xl font-bold text-white mb-1">Forest Complete!</h2>
          <p className="text-slate-400 mb-6">Your virtual forest has made a real impact</p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { icon: '🌳', label: 'Trees Planted', val: forest.length, color: '#22c55e' },
              { icon: '🌬️', label: 'CO₂ Absorbed', val: `${Math.round(totalCO2)} kg`, color: '#0ea5e9' },
              { icon: '🌍', label: 'Real Pledges', val: pledgeCount, color: '#a855f7' },
              { icon: '⭐', label: 'Points Earned', val: `+${pts}`, color: '#eab308' },
            ].map(s => (
              <div key={s.label} className="stat-card text-center">
                <p className="text-lg">{s.icon}</p>
                <p className="text-2xl font-bold" style={{ color: s.color }}>{s.val}</p>
                <p className="text-slate-500 text-xs mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {pledgeCount > 0 && (
            <div className="rounded-xl p-4 mb-6" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)' }}>
              <p className="text-green-400 font-semibold">🌱 You pledged to plant {pledgeCount} real tree{pledgeCount > 1 ? 's' : ''}!</p>
              <p className="text-slate-400 text-sm mt-1">Remember: even one real tree makes a difference. Go make it happen! 💪</p>
            </div>
          )}

          <div className="rounded-xl p-4 mb-6" style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)' }}>
            <p className="text-sky-300 text-sm font-medium">🌍 Real-World Impact Equivalent</p>
            <p className="text-white text-lg font-bold mt-1">
              Your {Math.round(totalCO2)} kg CO₂ = driving {Math.round(totalCO2 / 0.21)} km less 🚗
            </p>
          </div>

          <div className="space-y-2">
            <button onClick={() => window.location.reload()} className="btn-eco w-full py-3 text-sm">🔄 Play Again</button>
            <button onClick={() => navigate('/games')} className="btn-outline w-full py-3 text-sm">← Back to Games</button>
          </div>
        </div>
      </div>
    );
  }

  /* ── PLEDGE MODAL ── */
  const PledgeModal = () => {
    if (!showPledge) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
        <div className="glass-card p-8 max-w-md w-full text-center fade-in-up" style={{ border: '1px solid rgba(34,197,94,0.4)' }}>
          <div className="text-5xl mb-4 tree-bounce">{showPledge.title.split(' ')[0]}</div>
          <h3 className="text-2xl font-bold text-white mb-2">{showPledge.title}</h3>
          <p className="text-slate-300 mb-6 leading-relaxed">{showPledge.msg}</p>

          <div className="rounded-xl p-4 mb-6" style={{ background: 'rgba(34,197,94,0.1)' }}>
            <p className="text-green-400 text-sm font-medium mb-3">🌍 How to Plant a Real Tree:</p>
            <div className="text-left space-y-2">
              {PLANTING_TIPS.slice(0, 3).map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-lg">{tip.icon}</span>
                  <div>
                    <p className="text-white text-sm font-semibold">{tip.title}</p>
                    <p className="text-slate-400 text-xs">{tip.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <button onClick={acceptPledge}
              className="w-full py-3 rounded-xl font-bold text-white text-sm pledge-btn"
              style={{ background: 'linear-gradient(135deg, #22c55e, #10b981)' }}>
              🌱 I Pledge to Plant a Real Tree! (+50 bonus pts)
            </button>
            <button onClick={() => setShowPledge(null)}
              className="w-full py-2 rounded-xl text-slate-400 text-sm hover:text-white transition-colors">
              Maybe later
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ── MAIN GAME SCREEN ── */
  return (
    <div className={`page-bg min-h-screen ${screenShake ? 'screen-shake' : ''}`}>
      <PledgeModal />

      {/* ── ACHIEVEMENTS MODAL ── */}
      {showAchievements && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="glass-card p-6 max-w-2xl w-full fade-in-up flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">🏆 Achievements ({unlockedAchievements.length}/{ACHIEVEMENTS.length})</h2>
              <button onClick={() => setShowAchievements(false)} className="text-slate-400 hover:text-white text-2xl">×</button>
            </div>
            <div className="overflow-y-auto space-y-3 pr-2">
              {ACHIEVEMENTS.map(ach => {
                const unlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div key={ach.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl transition-all"
                    style={{
                      background: unlocked ? 'rgba(234,179,8,0.1)' : 'rgba(255,255,255,0.03)',
                      border: unlocked ? '1px solid rgba(234,179,8,0.3)' : '1px solid rgba(255,255,255,0.06)'
                    }}>
                    <div className={`text-4xl ${!unlocked && 'grayscale opacity-40'}`}>{ach.emoji}</div>
                    <div className="flex-1">
                      <p className={`font-bold ${unlocked ? 'text-yellow-400' : 'text-slate-300'}`}>{ach.title}</p>
                      <p className="text-sm text-slate-400">{ach.desc}</p>
                    </div>
                    {unlocked ? (
                      <span className="badge badge-gold hidden sm:flex">Unlocked!</span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500">Reward: {ach.reward} coins</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Floating particles */}
      {particles.map(p => (
        <div key={p.id} className="game-particle"
          style={{ left: p.x, top: p.y, '--dx': `${p.dx}px`, '--dy': `${p.dy}px` }}>
          {p.emoji}
        </div>
      ))}

      {/* Notification toasts */}
      <div className="fixed top-4 right-4 z-40 flex flex-col gap-2" style={{ maxWidth: 320 }}>
        {notifications.map(n => (
          <div key={n.id} className="notif-toast rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
            style={{ background: `${n.color}22`, border: `1px solid ${n.color}66`, color: n.color }}>
            {n.msg}
          </div>
        ))}
      </div>

      {/* Weather overlay for rain */}
      {(weather.id === 'rainy' || weather.id === 'stormy') && (
        <div className="rain-overlay" />
      )}

      <div className="relative z-10 flex h-screen overflow-hidden">
        {/* ═══ LEFT SIDEBAR ═══ */}
        <div className="w-72 flex-shrink-0 overflow-y-auto p-4 flex flex-col gap-3"
          style={{ background: 'rgba(255,255,255,0.03)', borderRight: '1px solid rgba(255,255,255,0.07)' }}>

          {/* Back + Title + Achievements Toggle */}
          <div>
            <button onClick={() => navigate('/games')} className="text-slate-500 hover:text-white text-xs mb-2 flex items-center gap-1">
              ← Back to Games
            </button>
            <div className="flex justify-between items-center">
              <h1 className="text-lg font-bold text-white flex items-center gap-2">🌱 Plant a Tree</h1>
              <button onClick={() => setShowAchievements(true)} className="text-xl hover:scale-110 transition-transform" title="Achievements">🏆</button>
            </div>
          </div>

          {/* Weather Widget */}
          <div className="rounded-xl p-3" style={{ background: `${weather.color}15`, border: `1px solid ${weather.color}33` }}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">{weather.emoji}</span>
                <span className="text-white text-sm font-bold">{weather.label}</span>
              </div>
              <span className="text-xs text-slate-400">{weatherTimer}s</span>
            </div>
            <div className="flex gap-2 text-xs mt-1">
              <span style={{ color: weather.color }}>💧 +{weather.waterRegen}/s</span>
              <span style={{ color: weather.growBonus >= 1 ? '#22c55e' : '#f97316' }}>
                🌱 {weather.growBonus}×
              </span>
            </div>
          </div>

          {/* Water Gauge */}
          <div className="rounded-xl p-3" style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)' }}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-white text-sm font-bold flex items-center gap-1">💧 Water</span>
              <span className="text-sky-400 text-xs font-bold">{Math.floor(water)}/{maxWater}</span>
            </div>
            <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${waterPercent}%`,
                  background: waterPercent > 30 ? 'linear-gradient(90deg, #0ea5e9, #38bdf8)' :
                    waterPercent > 10 ? '#f59e0b' : '#ef4444',
                }} />
            </div>
            <p className="text-slate-500 text-[10px] mt-1">Click trees to water them • Regens over time</p>
          </div>

          {/* Combo indicator */}
          {combo > 0 && (
            <div className="rounded-xl px-3 py-2 text-center combo-glow" style={{
              background: combo >= 8 ? 'rgba(234,179,8,0.15)' : combo >= 4 ? 'rgba(168,85,247,0.12)' : 'rgba(34,197,94,0.1)',
              border: `1px solid ${combo >= 8 ? 'rgba(234,179,8,0.4)' : combo >= 4 ? 'rgba(168,85,247,0.3)' : 'rgba(34,197,94,0.3)'}`,
            }}>
              <p className="font-bold text-sm" style={{
                color: combo >= 8 ? '#fbbf24' : combo >= 4 ? '#a78bfa' : '#4ade80'
              }}>
                🔥 {combo}× Combo! {combo >= 8 ? '🌟 LEGENDARY!' : combo >= 4 ? '⚡ GREAT!' : ''}
              </p>
              <p className="text-slate-500 text-[10px]">+{Math.round(Math.min(combo * 15, 150))}% growth bonus</p>
            </div>
          )}

          {/* Tree Selection */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">🌲 Tree Species</h3>
            <div className="space-y-1.5">
              {TREES.map(tree => {
                const unlocked = totalCO2 >= tree.unlockCO2;
                const isSelected = selectedTree === tree.id;
                const actualCost = Math.floor(tree.cost * costMultiplier);
                return (
                  <div key={tree.id}
                    onClick={() => unlocked && setSelectedTree(tree.id)}
                    className="rounded-xl p-2.5 cursor-pointer transition-all"
                    style={{
                      background: isSelected ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.03)',
                      border: isSelected ? '1px solid rgba(34,197,94,0.4)' : '1px solid transparent',
                      opacity: unlocked ? 1 : 0.4,
                      cursor: unlocked ? 'pointer' : 'not-allowed',
                    }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{tree.emoji}</span>
                        <div>
                          <p className="text-white text-sm font-semibold">{tree.name}</p>
                          <p className="text-slate-500 text-xs">{tree.co2PerSec} kg/s • {actualCost} coins</p>
                        </div>
                      </div>
                      {!unlocked && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }}>
                          🔒 {tree.unlockCO2}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upgrades */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">⬆️ Upgrades</h3>
            <div className="space-y-1.5">
              {UPGRADES.map(upg => {
                const owned = hasUpgrade(upg.id);
                const canBuy = coins >= upg.cost && !owned;
                return (
                  <div key={upg.id}
                    onClick={() => canBuy && buyUpgrade(upg)}
                    className="rounded-xl p-2.5 transition-all"
                    style={{
                      background: owned ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.03)',
                      border: owned ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(255,255,255,0.06)',
                      cursor: canBuy ? 'pointer' : 'default',
                      opacity: owned ? 0.6 : canBuy ? 1 : 0.4,
                    }}>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{upg.emoji}</span>
                      <div className="flex-1">
                        <p className="text-white text-sm font-semibold">{upg.name}</p>
                        <p className="text-slate-500 text-xs">{upg.desc}</p>
                      </div>
                      {owned ? (
                        <span className="text-green-400 text-xs font-bold">✓</span>
                      ) : (
                        <span className="text-yellow-400 text-xs font-bold">{upg.cost}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Finish Button */}
          <button onClick={finishGame}
            className="w-full py-2.5 rounded-xl font-bold text-white text-sm mt-auto"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            🏁 Finish & Collect Points
          </button>
        </div>

        {/* ═══ MAIN AREA ═══ */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Stats Bar */}
          <div className="flex flex-wrap gap-3 mb-5">
            {[
              { icon: '💰', label: 'Coins', val: Math.floor(coins), color: '#eab308', sub: `+${coinsPerSec}/s` },
              { icon: '🌬️', label: 'CO₂ Absorbed', val: `${Math.round(totalCO2)} kg`, color: '#0ea5e9', sub: co2BoostTimer > 0 ? `+${(totalCO2PerSec*2).toFixed(1)}/s (2× BOOST!)` : `+${totalCO2PerSec.toFixed(1)}/s` },
              { icon: '🌳', label: 'Trees', val: forest.length, color: '#22c55e', sub: `${matureTrees.length} mature` },
              { icon: '🌍', label: 'Real Pledges', val: pledgeCount, color: '#a855f7', sub: pledgeCount > 0 ? 'Keep going!' : 'None yet' },
            ].map(s => (
              <div key={s.label} className="stat-card flex items-center gap-3 px-4 py-3" style={{ minWidth: 155 }}>
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <p className="text-lg font-bold" style={{ color: s.color }}>{s.val}</p>
                  <p className="text-slate-500 text-xs">{s.label} <span className="text-slate-600">({s.sub})</span></p>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mb-5">
            <button onClick={plantTree}
              disabled={coins < Math.floor((selectedSpec?.cost || 0) * costMultiplier)}
              className="btn-eco flex items-center gap-2 text-sm px-6 py-3 disabled:opacity-40 disabled:cursor-not-allowed plant-btn">
              🌱 Plant {selectedSpec?.emoji} {selectedSpec?.name}
              <span className="text-xs opacity-70">({Math.floor((selectedSpec?.cost || 0) * costMultiplier)} coins)</span>
            </button>
            <button onClick={triggerRainDance}
              disabled={coins < 100 || weather.id === 'rainy' || weather.id === 'stormy'}
              className="flex items-center gap-2 text-sm px-6 py-3 rounded-xl font-bold transition-all
              disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #0ea5e9)', color: 'white', boxShadow: '0 4px 14px rgba(59,130,246,0.3)' }}>
              🌧️ Rain Dance
              <span className="text-xs opacity-70">(100 coins)</span>
            </button>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
              style={{ background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)' }}>
              <span className="text-sky-400 font-semibold">💧 {Math.floor(water)}</span>
              <span className="text-slate-500 text-xs">Click trees to water</span>
            </div>
          </div>

          {/* Threat banner */}
          {activeThreat && (
            <div className="rounded-xl px-4 py-3 mb-4 flex items-center gap-3 threat-pulse"
              style={{ background: `${activeThreat.color}15`, border: `1px solid ${activeThreat.color}44` }}>
              <span className="text-2xl">{activeThreat.emoji}</span>
              <div className="flex-1">
                <p className="text-white font-bold text-sm">{activeThreat.label}</p>
                <p className="text-slate-400 text-xs">{activeThreat.msg}</p>
              </div>
              <span className="text-xs font-bold px-2 py-1 rounded-full"
                style={{ background: `${activeThreat.color}33`, color: activeThreat.color }}>
                {threatTimer}s
              </span>
            </div>
          )}

          {/* Eco Fact Ticker */}
          <div className="glass-card px-4 py-3 mb-5 flex items-center gap-3"
            style={{ borderColor: 'rgba(34,197,94,0.2)' }}>
            <span className="text-lg">🌿</span>
            <p className="text-sm text-slate-300 flex-1 fact-ticker">{ECO_FACTS[factIdx % ECO_FACTS.length]}</p>
          </div>

          {/* Forest Visualization */}
          <div className="mb-5">
            <h2 className="text-white font-bold mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 text-xs">🌲</span>
              Your Forest
              <span className="text-slate-500 text-xs font-normal ml-2">Click trees to water them!</span>
            </h2>
            {forest.length === 0 ? (
              <div className="glass-card p-10 text-center">
                <p className="text-4xl mb-3">🏜️</p>
                <p className="text-slate-400">No trees yet! Plant your first tree to start your forest.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {forest.map(tree => {
                  const spec = TREES.find(t => t.id === tree.treeId);
                  const emoji = tree.stage === 'full' ? spec?.emoji : STAGE_EMOJI[tree.stage];
                  const needed = GROWTH_NEEDED[tree.stage] || 1;
                  const progress = tree.stage === 'full' ? 100 : Math.round((tree.waterPoints / needed) * 100);
                  const isThreatened = tree.threatened;
                  const threatInfo = isThreatened ? THREAT_TYPES.find(t => t.id === tree.threatType) : null;
                  const canWater = water >= 1 && tree.stage !== 'full' && waterCooldown <= 0 && !isThreatened;

                  return (
                    <div key={tree.id}
                      onClick={(e) => isThreatened ? defendTree(tree.id, e) : waterTree(tree.id, e)}
                      className={`rounded-xl flex flex-col items-center justify-center transition-all relative
                        ${canWater || isThreatened ? 'cursor-pointer tree-tile-hover' : tree.stage === 'full' ? 'cursor-default' : 'cursor-not-allowed'}
                        ${isThreatened ? 'threat-shake' : ''}
                        ${tree.stage === 'full' ? 'tree-mature-glow' : ''}`}
                      style={{
                        width: 90, height: 100,
                        background: isThreatened
                          ? `${threatInfo?.color}22`
                          : tree.stage === 'full'
                            ? `linear-gradient(135deg, ${spec?.color}22, ${spec?.color}11)`
                            : 'rgba(255,255,255,0.03)',
                        border: isThreatened
                          ? `2px solid ${threatInfo?.color}88`
                          : tree.stage === 'full'
                            ? `1px solid ${spec?.border}44`
                            : '1px solid rgba(255,255,255,0.06)',
                      }}>
                      {/* Threat indicator */}
                      {isThreatened && (
                        <span className="absolute -top-2 -right-2 text-lg threat-bounce">{threatInfo?.emoji}</span>
                      )}
                      
                      {/* Tree Name Label */}
                      <span className="text-white text-[9px] font-bold mb-0.5 truncate w-full text-center px-1" 
                            style={{ opacity: tree.stage === 'full' ? 1 : 0.7 }}>
                        {spec?.name}
                      </span>
                      
                      <span className={`text-3xl ${tree.stage === 'full' ? 'tree-bounce' : ''}`}>{emoji}</span>
                      <span className="text-slate-500 text-[10px] mt-0.5">{STAGE_LABEL[tree.stage]}</span>
                      {tree.stage !== 'full' && !isThreatened && (
                        <div className="absolute bottom-1.5 left-2 right-2 h-1.5 rounded-full overflow-hidden"
                          style={{ background: 'rgba(255,255,255,0.08)' }}>
                          <div className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${progress}%`,
                              background: progress > 70 ? '#22c55e' : progress > 30 ? '#eab308' : '#3b82f6',
                            }} />
                        </div>
                      )}
                      {/* Water hint on hover */}
                      {canWater && (
                        <span className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-2xl pointer-events-none">
                          💧
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Plant IRL Section */}
          <div className="glass-card p-5 mb-6" style={{ border: '1px solid rgba(34,197,94,0.2)' }}>
            <div className="flex items-center justify-between mb-3 cursor-pointer" onClick={() => setShowTips(!showTips)}>
              <h3 className="text-white font-bold flex items-center gap-2">
                🌍 Plant a Tree in Real Life!
              </h3>
              <span className="text-slate-500 text-sm">{showTips ? '▲ Hide' : '▼ Show Tips'}</span>
            </div>
            {showTips && (
              <div className="space-y-3 fade-in-up">
                {PLANTING_TIPS.map((tip, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg"
                    style={{ background: 'rgba(34,197,94,0.05)' }}>
                    <span className="text-xl mt-0.5">{tip.icon}</span>
                    <div>
                      <p className="text-white text-sm font-semibold">{tip.title}</p>
                      <p className="text-slate-400 text-xs">{tip.text}</p>
                    </div>
                  </div>
                ))}

                <div className="p-4 rounded-xl text-center mt-3"
                  style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.15), rgba(16,185,129,0.1))', border: '1px solid rgba(34,197,94,0.3)' }}>
                  <p className="text-green-400 font-bold text-sm mb-1">🤝 Organizations You Can Join</p>
                  <div className="flex flex-wrap justify-center gap-3 mt-2">
                    {['One Tree Planted 🌲', 'Team Trees 🌳', 'Plant for the Planet 🌍', 'Grow Trees 🌿'].map(org => (
                      <span key={org} className="badge badge-green text-xs">{org}</span>
                    ))}
                  </div>
                </div>

                {pledgeCount > 0 && (
                  <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)' }}>
                    <p className="text-purple-400 font-bold">🌱 Your Pledge Count: {pledgeCount} tree{pledgeCount > 1 ? 's' : ''}</p>
                    <p className="text-slate-500 text-xs mt-1">Every pledge = a promise to the planet 💚</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TreeClickerGame;
