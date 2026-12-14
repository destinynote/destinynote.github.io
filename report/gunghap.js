/* 운명노트 궁합: 두 사람 사주를 나란히 놓고 일간·띠·일지(배우자 자리)·오행을 비교해요.
   - 보고서(report.html)에서 Gunghap.section(...)으로 불러 써요. 계산은 saju.js 를 그대로 써요.
   - 이 파일은 계산기 폴더와 사이트 report 폴더에 똑같이 들어 있어요. 한쪽을 고치면 다른 쪽에도 복사해 주세요.
   - 말투: 부드러운 존댓말. 점수 대신 ◎ ○ △ 표시만 보여 줘요. */
(function (root) {
  "use strict";
  const EL5 = ["목", "화", "토", "금", "수"];
  const EL_HANJA = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" };
  const TTI = "쥐 소 호랑이 토끼 용 뱀 말 양 원숭이 닭 개 돼지".split(" ");
  const has = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const GAN_HAP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];
  const GAN_CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9]];
  const YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const SAMHAP = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]]; // 신자진 인오술 사유축 해묘미
  const CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  const HYEONG = [[2, 5], [5, 8], [1, 10], [10, 7], [0, 3]];
  const WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]; // 자미 축오 인유 묘신 진해 사술

  // 지지 두 글자 관계: 육합 > 삼합 > 충 > 형 > 원진 > 같음 > 없음
  function jiRel(a, b) {
    if (has(YUKHAP, a, b)) return "육합";
    if (a !== b && SAMHAP.some((g) => g.includes(a) && g.includes(b))) return "삼합";
    if (has(CHUNG, a, b)) return "충";
    if (has(HYEONG, a, b)) return "형";
    if (has(WONJIN, a, b)) return "원진";
    if (a === b) return "같음";
    return "";
  }
  // 도움 되는 오행 (보고서와 같은 방식)
  function helpEl(S, r) {
    const me = S.GAN_EL[r.pillars.day.gan];
    const rel = (k) => EL5[(me + k) % 5];
    const cand = r.strength.verdict === "신강 쪽" ? [1, 2, 3] : [4, 0];
    return { yong: cand.map(rel).sort((x, y) => r.ohaeng[x] - r.ohaeng[y])[0], fav: new Set(cand.map(rel)) };
  }

  function analyze(S, rA, rB) {
    const ga = rA.pillars.day.gan, gb = rB.pillars.day.gan;
    const ea = S.GAN_EL[ga], eb = S.GAN_EL[gb];
    const items = []; let score = 0;

    // ① 일간 궁합 (나 ↔ 상대)
    let il;
    if (has(GAN_HAP, ga, gb)) { il = { t: "합", mk: 2, txt: `${S.GAN[ga]}${S.GAN[gb]}합이에요. 두 사람의 본바탕이 서로 끌어당기는, 궁합에서 가장 반가운 관계예요. 처음 만났을 때부터 편안함을 느끼기 쉬워요.` }; }
    else if (has(GAN_CHUNG, ga, gb)) { il = { t: "충", mk: -1, txt: `${S.GAN[ga]}${S.GAN[gb]}충이에요. 성향이 정반대라 처음엔 부딪히기 쉽지만, 서로 없는 면을 채워 주는 자극이 되기도 해요. 상대의 방식을 '틀림'이 아닌 '다름'으로 봐 주세요.` }; }
    else if (ea === eb) { il = { t: "같음", mk: 1, txt: `둘 다 ${EL5[ea]}(${EL_HANJA[EL5[ea]]}) 기운이에요. 생각과 속도가 비슷해 친구처럼 편한 사이예요. 다만 고집이 부딪힐 때는 한 걸음씩 양보해 주세요.` }; }
    else if ((ea + 1) % 5 === eb) { il = { t: "생", mk: 1, txt: `${EL5[ea]}(${EL_HANJA[EL5[ea]]})가 ${EL5[eb]}(${EL_HANJA[EL5[eb]]})를 살려 주는 관계예요. __A__님이 __B__님을 챙기고 키워 주는 쪽이 되기 쉬워요.` }; }
    else if ((eb + 1) % 5 === ea) { il = { t: "생", mk: 1, txt: `${EL5[eb]}(${EL_HANJA[EL5[eb]]})가 ${EL5[ea]}(${EL_HANJA[EL5[ea]]})를 살려 주는 관계예요. __B__님이 __A__님을 든든하게 받쳐 주는 쪽이 되기 쉬워요.` }; }
    else { il = { t: "극", mk: 0, txt: `${(ea + 2) % 5 === eb ? "__A__님이 __B__님을" : "__B__님이 __A__님을"} 다잡아 주는(극하는) 관계예요. 긴장감이 있어 서로를 성장시키지만, 잔소리처럼 들리지 않게 말투를 부드럽게 해 주세요.` }; }
    score += il.mk; items.push({ h: "일간 궁합", sub: "타고난 나 ↔ 상대", ...il });

    // ② 띠 궁합 (연지)
    const ya = rA.pillars.year.ji, yb = rB.pillars.year.ji, yr = jiRel(ya, yb);
    const ttiTxt = {
      육합: ["잘 맞는 띠(육합)예요. 서로 마음이 잘 통하고 함께 있으면 편안해요.", 2],
      삼합: ["뜻이 모이는 띠(삼합)예요. 같은 목표를 향해 함께 나아가기 좋아요.", 2],
      충: ["부딪히는 띠(충)예요. 생활 습관·가치관 차이가 드러나기 쉬우니 대화를 자주 나눠 주세요.", -1],
      형: ["서로 긁히기 쉬운 띠(형)예요. 사소한 말에 서운해지기 쉬우니 표현을 다정하게 해 주세요.", -1],
      원진: ["괜히 서운해지기 쉬운 띠(원진)예요. 마음을 짐작하지 말고 말로 확인하는 습관이 도움이 돼요.", -1],
      같음: ["같은 띠예요. 취향과 생활 리듬이 비슷해 편한 사이예요.", 1],
      "": ["띠끼리 크게 끌거나 부딪히지 않는 무난한 사이예요.", 0],
    }[yr];
    score += ttiTxt[1]; items.push({ h: "띠 궁합", sub: `${TTI[ya]}띠 ↔ ${TTI[yb]}띠`, t: yr || "무난", mk: ttiTxt[1], txt: ttiTxt[0] });

    // ③ 일지 궁합 (배우자 자리) — 결혼 궁합에서 가장 많이 보는 부분
    const da = rA.pillars.day.ji, db = rB.pillars.day.ji, dr = jiRel(da, db);
    const dayTxt = {
      육합: [`배우자 자리끼리 합(${S.JI[da]}${S.JI[db]}합)이에요. 함께 사는 생활이 잘 맞고 정이 깊어지는 관계예요.`, 2],
      삼합: [`배우자 자리끼리 뜻이 모여요(${S.JI[da]}${S.JI[db]} 삼합). 가정을 함께 꾸려 가는 힘이 좋아요.`, 2],
      충: [`배우자 자리끼리 부딪혀요(${S.JI[da]}${S.JI[db]}충). 함께 지내며 생활 방식 차이가 드러나기 쉬우니, 각자의 시간과 공간을 존중해 주세요.`, -2],
      형: [`배우자 자리끼리 긁혀요(${S.JI[da]}${S.JI[db]}형). 작은 일로 다투기 쉬우니 감정이 올라올 땐 잠깐 쉬었다가 이야기해 주세요.`, -1],
      원진: [`배우자 자리끼리 원진(${S.JI[da]}${S.JI[db]})이에요. 서운함이 쌓이지 않게 고마운 마음을 자주 표현해 주세요.`, -1],
      같음: [`배우자 자리가 같은 글자(${S.JI[da]})예요. 생활 습관이 닮아 편하지만, 서로에게 새로움을 주는 노력도 필요해요.`, 1],
      "": [`배우자 자리끼리 크게 부딪히지 않아 차분하고 안정적인 관계예요.`, 1],
    }[dr];
    score += dayTxt[1]; items.push({ h: "배우자 자리 궁합", sub: `일지 ${S.JI[da]} ↔ ${S.JI[db]}`, t: dr || "무난", mk: dayTxt[1], txt: dayTxt[0] });

    // ④ 오행 서로 채워 주기
    const hA = helpEl(S, rA), hB = helpEl(S, rB);
    const giveB = rB.ohaeng[hA.yong], giveA = rA.ohaeng[hB.yong];
    const fill = [];
    if (giveB >= 2) { score += 1; fill.push(`__A__님에게 도움 되는 <b>${hA.yong}(${EL_HANJA[hA.yong]})</b> 기운을 __B__님이 ${giveB}개나 가지고 있어요. __B__님 곁에 있으면 __A__님의 운이 살아나요.`); }
    if (giveA >= 2) { score += 1; fill.push(`__B__님에게 도움 되는 <b>${hB.yong}(${EL_HANJA[hB.yong]})</b> 기운을 __A__님이 ${giveA}개 가지고 있어요. __A__님이 __B__님의 든든한 힘이 돼요.`); }
    // 이미 위에서 말한 오행은 빼고, 한쪽에 없는 오행을 다른 쪽이 2개 이상 가졌을 때만
    const noneA = EL5.filter((e) => !rA.ohaeng[e] && rB.ohaeng[e] >= 2 && !(giveB >= 2 && e === hA.yong));
    const noneB = EL5.filter((e) => !rB.ohaeng[e] && rA.ohaeng[e] >= 2 && !(giveA >= 2 && e === hB.yong));
    const eul = (list) => (/[목금]$/.test(list[list.length - 1]) ? "을" : "를"); // 목·금은 받침이 있어요
    if (noneA.length) fill.push(`__A__님에게 없는 ${noneA.map((e) => `${e}(${EL_HANJA[e]})`).join("·")}${eul(noneA)} __B__님이 채워 줘요.`);
    if (noneB.length) fill.push(`__B__님에게 없는 ${noneB.map((e) => `${e}(${EL_HANJA[e]})`).join("·")}${eul(noneB)} __A__님이 채워 줘요.`);
    const fillMk = (giveB >= 2 ? 1 : 0) + (giveA >= 2 ? 1 : 0);
    items.push({ h: "오행 채워 주기", sub: "서로에게 필요한 기운", t: fillMk === 2 ? "서로 보완" : fillMk ? "한쪽 보완" : "각자", mk: fillMk,
      txt: fill.length ? fill.join(" ") : "서로 필요한 기운을 직접 채워 주기보다는, 각자 자기 자리에서 힘을 내는 관계예요. 함께 산책하기·여행처럼 둘이 같이 기운을 채우는 활동이 좋아요." });

    const grade = score >= 4 ? ["◎ 잘 맞아요", "#1B6E3F", "#DDF3E6"] : score >= 1 ? ["○ 무난해요", "#0B3D91", "#EAF1FF"] : ["△ 노력하면 좋아져요", "#A8342A", "#FDE7E4"];
    return { items, score, grade, hA, hB, il, yr, dr };
  }

  // 두 사람에게 함께 좋은 달 / 조심할 달
  function months(S, rA, rB, hA, hB, list) {
    const rate = (r, h, m) => (h.fav.has(S.EL[S.GAN_EL[m.gan]]) ? 1 : -1) + (h.fav.has(S.EL[S.JI_EL[m.ji]]) ? 1 : -1) + (jiRel(m.ji, r.pillars.day.ji) === "육합" ? 1 : 0) - (jiRel(m.ji, r.pillars.day.ji) === "충" ? 1 : 0);
    const x = list.map((m) => ({ m, a: rate(rA, hA, m), b: rate(rB, hB, m) }));
    const good = x.filter((v) => v.a >= 0 && v.b >= 0 && v.a + v.b >= 1).sort((p, q) => q.a + q.b - (p.a + p.b)).slice(0, 3).sort((p, q) => list.indexOf(p.m) - list.indexOf(q.m));
    const bad = x.filter((v) => v.a < 0 && v.b < 0).slice(0, 2);
    return { good, bad };
  }

  // 보고서에 넣을 HTML. ctx: { S, T, rA, rB, nameA, nameB, TY, monthList, mLabel, esc, ELC }
  function section(ctx) {
    const { S, T, rA, rB, TY, monthList, mLabel, esc, ELC } = ctx;
    const A = esc(ctx.nameA || "나"), B = esc(ctx.nameB || "상대");
    const fill = (s) => s.replace(/__A__/g, A).replace(/__B__/g, B);
    const g = analyze(S, rA, rB);
    const mo = months(S, rA, rB, g.hA, g.hB, monthList);
    const keys = ["hour", "day", "month", "year"], lab = { hour: "시주", day: "일주", month: "월주", year: "연주" };
    const chip = (r, k, i) => {
      const p = r.pillars[k]; if (!p) return `<td style="padding:4px"><div style="background:#EEF1F6;color:#9AA6BC;border-radius:8px;padding:6px 0;font-weight:800">?</div></td>`;
      const ch = (idx, el) => `<span style="display:inline-block;width:30px;padding:4px 0;border-radius:7px;color:#fff;background:${ELC(el)};${k === "day" && idx === 0 ? "box-shadow:0 0 0 3px #FFB800;" : ""}">${p.text[idx]}</span>`;
      return `<td style="padding:4px;font-weight:900;font-size:17px">${ch(0, S.EL[S.GAN_EL[p.gan]])} ${ch(1, S.EL[S.JI_EL[p.ji]])}</td>`;
    };
    const ilA = T.ilgan[rA.ilgan.gan], ilB = T.ilgan[rB.ilgan.gan];
    const row = (r, nm, il) => `<tr><th style="text-align:left;padding:4px 8px;font-size:14px">${nm}<br><small style="font-weight:600;color:#3A4F7A">${r.ilgan.gan}${r.ilgan.el} · ${il.img}</small></th>${keys.map((k) => chip(r, k)).join("")}</tr>`;
    const side = `<table style="width:100%;border-collapse:separate;border-spacing:0;text-align:center;margin-bottom:12px">
      <tr><td></td>${keys.map((k) => `<th style="font-size:13px;color:#3A4F7A;padding:2px">${lab[k]}</th>`).join("")}</tr>
      ${row(rA, A, ilA)}${row(rB, B, ilB)}</table>`;
    const [gt, gfg, gbg] = g.grade;
    const mkOf = (v) => (v >= 2 ? ["◎", "#1B6E3F", "#DDF3E6"] : v >= 0 ? ["○", "#0B3D91", "#EAF1FF"] : ["△", "#A8342A", "#FDE7E4"]);
    const cards = g.items.map((it) => {
      const [m, fg, bg] = mkOf(it.mk);
      return `<div class="tp"><div class="th">${it.h} <small style="font-weight:600;color:#3A4F7A">${it.sub}</small> <span class="mk" style="color:${fg};background:${bg};margin-left:6px">${m} ${it.t}</span></div><p contenteditable="true">${fill(it.txt)}</p></div>`;
    }).join("");
    const lead = g.il.t === "합" ? "본바탕이 서로 끌어당기는" : g.dr === "육합" || g.dr === "삼합" ? "함께 사는 생활이 잘 맞는" : g.yr === "육합" || g.yr === "삼합" ? "마음이 잘 통하는" : g.score >= 1 ? "서로 다른 점을 채워 주는" : "다름 속에서 함께 자라는";
    const tip = g.dr === "충" || g.yr === "충" ? "서로의 시간과 공간을 존중할수록" : g.il.t === "극" ? "말을 한 번 더 부드럽게 다듬을수록" : g.il.t === "같음" ? "한 걸음씩 양보할수록" : "고마운 마음을 자주 표현할수록";
    const monthTxt = (mo.good.length ? `두 사람에게 함께 좋은 달은 ${mo.good.map((v) => `<b>${mLabel(v.m)}</b>`).join(", ")}이에요. 여행·기념일·중요한 약속을 이때 잡아 보세요. ` : `${TY}년은 두 사람의 좋은 달이 서로 엇갈려요. 각자 좋은 달에 서로를 응원해 주세요. `) +
      (mo.bad.length ? `${mo.bad.map((v) => `<b>${mLabel(v.m)}</b>`).join(", ")}은 둘 다 기운이 약한 달이라, 큰 결정이나 다툼은 피하고 쉬어 가세요.` : "");
    return `<div class="sec"><h2><span class="n">__N__</span>💞 두 사람 궁합 <small>(${A}님 ↔ ${B}님)</small></h2>
      ${side}
      <div style="display:flex;align-items:center;gap:12px;background:${gbg};border-radius:12px;padding:12px 16px;margin-bottom:12px">
        <b style="font-size:20px;color:${gfg};white-space:nowrap">${gt}</b>
        <span contenteditable="true" style="font-weight:700">${A}님과 ${B}님은 <b>${lead}</b> 인연이에요. ${tip} 더 단단해지는 사이예요.</span>
      </div>
      ${cards}
      <div class="mrow"><span class="lb y">${TY}년 함께</span><span contenteditable="true">${monthTxt}</span></div>
      <p class="tiny" style="margin-top:8px">◎ 잘 맞음 · ○ 무난 · △ 노력 필요 — 일간·띠·배우자 자리(일지)·오행을 함께 본 참고 표시예요. 궁합은 정해진 답이 아니라 서로를 이해하는 지도로 봐 주세요.</p>
    </div>`;
  }

  const api = { analyze, section, jiRel };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Gunghap = api;
})(typeof window !== "undefined" ? window : globalThis);
