/* Mo Factory – "My Factory": spend coins on belts, walls and decorations.
   Purely for fun: no level needs any of it, nothing costs real money, and nothing is random. */
(function () {
  const MF = window.MF, $ = MF.$;
  const t = (k, v) => MF.i18n.t(k, v), L = (o) => o[MF.i18n.lang] || o.en;

  const Factory = {
    render() {
      const f = MF.Save.data.factory, own = (k) => f.owned.includes(k);
      const belt = MF.SHOP.belt.find((b) => b.id === f.belt), wall = MF.SHOP.wall.find((w) => w.id === f.wall);
      $('#fprev').innerHTML = `<div class="fp-wall${wall.id === 'night' ? ' dark' : ''}" style="--wall:${wall.a};--wall2:${wall.b};--floor:${wall.f};--belt:${belt.a};--belt2:${belt.b}">
          <div class="decos">${f.deco.map((d) => `<span class="deco d-${d}">${MF.Art.deco(d)}</span>`).join('')}</div>
          <img class="fp-mo" src="art/mo/mo.webp" alt="">
          <div class="fp-belt"><img src="art/products/apple.webp" alt=""><img src="art/products/banana.webp" alt=""><img src="art/products/grapes.webp" alt=""></div>
          <span class="fp-truck">${MF.Art.truck()}</span>
        </div><p class="hintline">${t('factoryS')}</p>`;
      const card = (type, it, prev) => {
        const key = type + ':' + it.id, has = own(key), active = type === 'deco' ? f.deco.includes(it.id) : f[type] === it.id;
        const btn = !has ? `<span class="price"><span class="cico">${MF.Art.coin()}</span>${it.price}</span>` : `<span class="state${active ? ' on' : ''}">${type === 'deco' ? (active ? t('off') : t('on')) : active ? t('used') : t('use')}</span>`;
        return `<button class="sitem${active ? ' active' : ''}${has ? ' own' : ''}" data-type="${type}" data-id="${it.id}"><span class="sprev">${prev}</span><b>${L(it.name)}</b>${btn}</button>`;
      };
      $('#shop').innerHTML =
        `<h4 class="fun">${t('shop.belt')}</h4><div class="srow">` + MF.SHOP.belt.map((b) => card('belt', b, `<i class="sw belt" style="--a:${b.a};--b:${b.b}"></i>`)).join('') + '</div>' +
        `<h4 class="fun">${t('shop.wall')}</h4><div class="srow">` + MF.SHOP.wall.map((w) => card('wall', w, `<i class="sw wall" style="--a:${w.a};--b:${w.b};--f:${w.f}"></i>`)).join('') + '</div>' +
        `<h4 class="fun">${t('shop.deco')}</h4><div class="srow">` + MF.SHOP.deco.map((d) => card('deco', d, MF.Art.deco(d.id))).join('') + '</div>';
      MF.UI.coins();
    },
    pick(type, id) {
      const S = MF.Save, f = S.data.factory, it = MF.SHOP[type].find((x) => x.id === id), key = type + ':' + id; if (!it) return;
      if (!f.owned.includes(key)) {
        if (S.data.coins < it.price) { MF.Audio.sfx.oops(); MF.UI.toast(t('needCoins')); return; }
        f.owned.push(key); S.addCoins(-it.price); MF.Audio.sfx.buy(); MF.UI.toast(t('bought')); MF.UI.burst($('#fprev'), '#ffc928');
        if (type === 'deco') f.deco.push(id); else f[type] = id;
      } else {
        MF.Audio.sfx.tap();
        if (type === 'deco') { const i = f.deco.indexOf(id); if (i >= 0) f.deco.splice(i, 1); else f.deco.push(id); } else f[type] = id;
      }
      S.save(); Factory.render();
    },
    init() { $('#shop').addEventListener('click', (e) => { const b = e.target.closest('.sitem'); if (b) Factory.pick(b.dataset.type, b.dataset.id); }); },
  };
  MF.Factory = Factory;
  MF.on('lang', () => { if (MF.scene === 'factory') Factory.render(); });
})();
