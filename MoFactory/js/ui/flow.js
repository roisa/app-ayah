/* Mo Factory – GameManager, LevelManager, ProgressManager and RewardManager in one small file:
   opening a world (its levels load on demand), starting a level with Bismillah, and what
   happens when a level is finished (stars, coins, discoveries, unlocks, Alhamdulillah). */
(function () {
  const MF = window.MF, $ = MF.$;
  const t = (k, v) => MF.i18n.t(k, v), L = (o) => o[MF.i18n.lang] || o.en;
  const loading = {};

  /* Load a script once (used for each world's level file). */
  function loadScript(src) {
    if (loading[src]) return loading[src];
    return (loading[src] = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loading[src]; bad(new Error('Could not load ' + src)); }; document.head.appendChild(s); }));
  }
  const preload = (round) => { const seen = {}; round.stream.forEach((it) => { const d = MF.PRODUCTS[it.p]; if (d.asset && !seen[d.asset]) { seen[d.asset] = 1; new Image().src = d.asset; } }); };

  const Game = {
    world: null, level: null,
    ensureWorld(id) {
      const w = MF.WORLDS.find((x) => x.id === id);
      if (!w || !w.ready) return Promise.reject(new Error('World not ready'));
      return MF.LEVELS && MF.LEVELS[id] ? Promise.resolve(w) : loadScript(w.file).then(() => w);
    },
    openWorld(id) {
      return Game.ensureWorld(id).then(() => { Game.world = id; MF.UI.show('map'); })
        .catch(() => MF.UI.toast(t('soon')));
    },
    start(n) {
      const levels = MF.LEVELS[Game.world], level = levels[n - 1]; if (!level) return;
      /* app: the first half of a factory's levels is free */
      if (window.MoStore&&MoStore.paid(n, Math.ceil(levels.length / 2))) { ['win', 'pause'].forEach((id) => MF.UI.ov(id, false)); MF.UI.show('map'); MoStore.open(); return; }
      Game.level = level;
      if (MF.scene !== 'play') MF.UI.show('play');
      ['win', 'pause'].forEach((id) => MF.UI.ov(id, false));
      MF.Play.load(Game.world, level); preload(MF.Play.state.round);
      /* Bismillah card: shows the order in pictures and reads the goal aloud */
      const R = MF.Play.state.round, goal = t('goal.' + level.skill);
      $('#bismGoal').innerHTML = `<small>${t('orderFor', { c: t('c.' + (level.customer || 'stall')) })}</small><div class="gicons">` + R.order.map((o) =>
        `<span class="gi">${o.pattern ? MF.Art.pimg(R.rounds[0].seq[0]) + MF.Art.pimg(R.rounds[0].seq[1]) : o.make ? MF.Art.made(o.make, o.p) : MF.Art.label(Object.assign(R.type === 'order' ? { size: 'l' } : {}, o.rule))}${o.pattern ? '' : `<b>${o.sum ? o.sum.join('+') : o.n}</b>`}</span>`).join('') + '</div>';
      $('#bismText').textContent = goal;
      MF.UI.ov('bism', true); MF.Audio.say(goal);
      MF.Save.data.stats.plays++; MF.Save.save();
    },
    begin() { MF.UI.ov('bism', false); MF.Audio.sfx.bism(); MF.Audio.say(t('sayBism')); MF.Play.begin(); },

    /* A level was finished: work out the rewards and save. */
    win(res) {
      const S = MF.Save, level = res.level, sv = S.world(res.world), levels = MF.LEVELS[res.world], N = levels.length;
      const stars = MF.Rules.stars(res.mistakes, res.age), before = sv.stars[level.id] || 0, first = !before;
      let coins = first ? (level.rewards.coins || 10) + stars * 5 : stars * 2;
      const fresh = res.seen.filter((p) => !S.data.found[p]); fresh.forEach((p) => (S.data.found[p] = 1)); coins += fresh.length * 2;
      let newMachine = null;
      if (level.machine && !S.data.machines.includes(level.machine)) { S.data.machines.push(level.machine); newMachine = level.machine; }
      sv.stars[level.id] = Math.max(before, stars); sv.open = Math.max(sv.open, Math.min(N, level.id + 1));
      S.data.stats.wins++; S.data.stats.mistakes += res.mistakes; S.data.stats.skills[level.skill] = (S.data.stats.skills[level.skill] || 0) + 1;
      S.addCoins(coins);                                   // also saves
      const result = { stars, coins, fresh, newMachine, last: level.id >= N, first };
      Game.showWin(level, res, result); MF.emit('level:saved', result);
      return result;
    },
    showWin(level, res, r) {
      const A = MF.Audio; A.sfx.win(); A.say(t('sayAlh')); MF.UI.confetti($('#winFx'));
      $('#winSub').textContent = r.last ? t('worldDone') : t('lvlDone', { n: level.id });
      const is = $('#winStars').children;
      [...is].forEach((i, k) => { i.className = ''; if (k < r.stars) setTimeout(() => { i.className = 'on'; A.sfx.star(k); }, 450 + k * 320); });
      $('#winCoins').textContent = '+' + r.coins; setTimeout(() => A.sfx.coin(), 1500);
      let extra = r.last ? '<img class="trophy" src="art/ui/trophy.webp" alt="">' : '';
      if (r.newMachine) extra += `<div class="ribbon">${t('newMachine', { m: L(MF.MACHINES[r.newMachine].name) })}</div>`;
      if (res.shared) extra += `<p class="sharednote">${t('shared', { n: res.shared })}</p>`;
      $('#winExtra').innerHTML = extra;
      $('#winMade').innerHTML = res.seen.slice(0, 6).map((p) => `<span class="mk${r.fresh.includes(p) ? ' new' : ''}">${MF.Art.pimg(p)}${r.fresh.includes(p) ? `<em>${t('newFound')}</em>` : ''}</span>`).join('');
      const facts = MF.FACTS[res.world] || [], f = facts[(level.id - 1) % Math.max(1, facts.length)];
      $('#winFact').textContent = f ? f[MF.i18n.lang === 'id' ? 1 : 0] : '';
      $('#winNext').style.display = r.last ? 'none' : '';
      if (r.newMachine) setTimeout(() => A.sfx.unlock(), 1900);
      MF.UI.ov('win', true);
    },
    init() {
      MF.on('level:win', Game.win);
      $('#bismBtn').onclick = Game.begin;
      $('#winNext').onclick = () => { MF.UI.ov('win', false); Game.start(Game.level.id + 1); };
      $('#winAgain').onclick = () => { MF.UI.ov('win', false); Game.start(Game.level.id); };
      $('#winMap').onclick = () => { MF.UI.ov('win', false); MF.Play.cleanup(); MF.UI.back(); };
      const menu = (key) => () => { MF.Audio.sfx.tap(); $('#pauseT').textContent = t(key); MF.UI.ov('pause', true); };
      $('#pPause').onclick = menu('paused'); $('#pSet').onclick = menu('settingsT');
      $('#paResume').onclick = () => { MF.Audio.sfx.tap(); MF.UI.ov('pause', false); };
      $('#paAgain').onclick = () => { MF.UI.ov('pause', false); Game.start(Game.level.id); };
      $('#paMap').onclick = () => { MF.UI.ov('pause', false); MF.Play.cleanup(); MF.UI.back(); };
    },
  };
  MF.Game = Game;
})();
