/* 카드뉴스용 게임 빨리 감기 도우미(tools/cards.py가 게임 위에 얹어 씀). 시험실(시험실 페이지)과 같은 규칙: 무적, 레벨업은 첫 카드, 1차 전직은 갈래 0 */
(function(){
  function steer() {
    const P = G.P;
    let vx = 0, vy = 0, tg = null, best = 1e9;
    for (const e of G.enemies) {
      if (e.dead || e.prop) continue;
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1, lim = e.boss ? 110 : 70;
      if (d < lim) { const w = (e.boss ? 3 : 1) * (lim - d) / lim / d; vx += dx * w; vy += dy * w; }
    }
    for (const it of G.items) { const d = Math.hypot(it.x - P.x, it.y - P.y); if (d < best && d < 260) { best = d; tg = it; } }
    if (!tg && G.shrine) tg = G.shrine;
    if (!tg) for (const g of G.gems) { const d = Math.hypot(g.x - P.x, g.y - P.y); if (d < best && d < 150) { best = d; tg = g; } }
    if (tg) { const dx = tg.x - P.x, dy = tg.y - P.y, d = Math.hypot(dx, dy) || 1; vx += dx / d * 0.6; vy += dy / d * 0.6; }
    else { vx += Math.cos(G.time * 0.3) * 0.3; vy += Math.sin(G.time * 0.3) * 0.3; }
    const l = Math.hypot(vx, vy);
    joy = l < 0.05 ? null : {id: 1, active: true, ox: 0, oy: 0, x: vx / l * 40, y: vy / l * 40};
  }  function autoPick(br) {
    armUntil = 0;
    if (modal === 'scene') return sceneNext(), true;
    if (modal === 'story') return bookNext(), true; // v23.13 이야기 책장: 그냥 닫으면 다음 막으로 가는 일이 사라져 제1막 뒤에 멈춘다
    if (modal === 'levelup') return pickOpt(0), true;
    if (modal === 'adv' && advPick.length) return advPick[G.P.tier === 0 ? Math.min(br, advPick.length - 1) : 0](), true;
    if (modal === 'bless' && blessPick.length) return blessPick[0](), true;
    if (modal === 'petpick' && petPick.length) return petPick[0](), true;
    if (modal === 'pick' && pickFns.length) return pickFns[0](), true;
    if (modal === 'chest') return $('#chestOk').onclick(), true;
    if (modal === 'tavern') return $('#tavGo').onclick(), true;
    if (modal === 'over') return false;
    show(null);
    return true;
  }  function dispatchQueue() {
    if (modal || !G.queue.length || G.over || G.clearT !== undefined) return;
    const q = takeQueued();
    if (q === 'adv' && G.P.tier < tierMax(G.cid, G.P.branch)) openAdv();
    else if (q === 'bless') openBless();
    else if (q === 'awk' && G.P.tier >= 5 && G.awkN < 5) openAwk();
    else if (q === 'ult' && G.P.tier >= 5 && G.awkN >= 4 && !G.ult) openUlt();
    else if (q === 'seal') openSeal();
    else if (q === 'temper') openTemper();
    else openLevel();
  }  const god = () => { if (G && G.P) { G.P.hp = G.P.maxHp; G.P.iframe = Math.max(G.P.iframe || 0, 0.5); } };
  window.__ff={steer,autoPick,dispatchQueue,god};
})();
