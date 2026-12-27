/* ======================= v23.13 막 앞뒤의 이야기 =======================
   설계: docs/superpowers/specs/2026-12-27-act-stories-design.md
   막마다 떠나기 전과 평정한 뒤에 옛 책 『퇴마록』의 책장 한 장이 뜬다. 그림과 글뿐이고, 싸움의 규칙과 게임 난수는 건드리지 않는다. */

/* ── 삽화 ── */
/* 그림 속에 설 퇴마사의 차림: 출정 중이면 지금 차림, 아니면 고른 퇴마사의 처음 차림(설화에서 얻은 옷 빛깔까지) */
function storyLook() {
  if (G && G.P) return playerLook();
  const cid = typeof selChar === 'string' && CHARS[selChar] ? selChar : 'seonbi',
    sk = taleSkin(cid);
  return sk ? skinLook(CHARS[cid].look, sk.A) : CHARS[cid].look;
}
/* 이번 출정에 함께 가는 견습('boy' · 'girl' · 없으면 null) */
const storyKid = () => (G && G.ap ? G.ap.kid : null);
const storyDraw = id => {
  const g = new StoryPx();
  STORY_PIC[id](g);
  return g;
};
/* 종이로 굳힌 삽화. 한 번 그리면 기억하고, 차림이나 견습이 바뀌면 새로 그린다. 없는 쪽은 null */
const storySeen = {look: null, kid: null, m: new Map()};
function storyPic(id) {
  if (!STORY_PIC[id]) return null;
  const look = storyLook(),
    kid = storyKid();
  if (storySeen.look !== look || storySeen.kid !== kid) {
    Object.assign(storySeen, {look, kid});
    storySeen.m.clear();
  }
  let c = storySeen.m.get(id);
  if (!c) storySeen.m.set(id, (c = storyDraw(id).leaf(id.charCodeAt(0))));
  return c;
}
