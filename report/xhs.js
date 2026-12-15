/* ─────────────────────────────────────────────
   [운명노트] 중국 샤오홍슈 풀이 (무료 · 재미용)
   중국 샤오홍슈에서 화제가 된 '종합 사주 풀이' 순서를 따라,
   운명노트 계산기가 미리 정해 둔 규칙으로 정리해요. (AI가 쓴 글이 아니에요)
   report/index.html 의 buildPerson() 이 계산한 값을 받아서 보고서 HTML을 만들어요.
   ───────────────────────────────────────────── */
(function () {
  const EL5 = ["목", "화", "토", "금", "수"];
  const HZ = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" };
  const GROUPS = ["비겁", "식상", "재성", "관성", "인성"];

  // 도움 되는 기운(오행)을 가진 사람: 형용사 말고 행동으로
  const PERSON = {
    목: { act: "새로 배운 걸 먼저 같이 해 보자고 제안하고, 약속을 미루기보다 일단 시작해 보는 사람", fight: "다투면 그 자리에서 길게 따지기보다 하루 지나 먼저 '어제 얘기 다시 하자'고 꺼내요", jobs: "교육·출판·디자인·기획", why: "목(木)은 자라고 키우는 기운이라 가르치고 만드는 일에 많이 모여요" },
    화: { act: "좋은 일이 생기면 바로 전화해서 알려 주고, 모임에서 분위기를 먼저 띄우는 사람", fight: "다투면 감정을 바로 말하고, 풀릴 때도 빨리 풀려요", jobs: "방송·마케팅·뷰티·공연", why: "화(火)는 밝게 드러내는 기운이라 보여 주고 알리는 일에 많이 모여요" },
    토: { act: "한 말은 꼭 지키고, 연락 시간이 일정하며, 생활비·약속을 꼼꼼히 챙기는 사람", fight: "다투면 말수가 줄지만 금방 떠나지 않고 자리를 지켜요", jobs: "공공기관·부동산·중개·관리", why: "토(土)는 받치고 지키는 기운이라 안정된 자리를 맡는 일에 많이 모여요" },
    금: { act: "결정이 빠르고, 해 줄 수 있는 것과 없는 것을 처음부터 분명히 말해 주는 사람", fight: "다투면 핵심만 짧게 말하고, 사과도 군더더기 없이 해요", jobs: "금융·법률·IT·정밀 기술", why: "금(金)은 자르고 정리하는 기운이라 기준과 숫자를 다루는 일에 많이 모여요" },
    수: { act: "말수는 적어도 필요한 정보를 먼저 찾아 건네고, 내 속도를 기다려 주는 사람", fight: "다투면 한발 물러나 생각할 시간을 가진 뒤 차분히 이야기해요", jobs: "연구·무역·유통·데이터", why: "수(水)는 흐르고 스며드는 기운이라 정보와 사람 사이를 잇는 일에 많이 모여요" },
  };
  // 무리별로 본능적으로 원하는 것 / 그걸 얻으려다 내려놓게 되는 것
  const WANT = {
    비겁: ["자유", "내 방식대로 사는 것", "누군가에게 기대는 편안함"],
    식상: ["자기실현", "내 재능을 알아봐 주는 무대", "정해진 틀 안의 안정"],
    재성: ["부", "손에 잡히는 결과", "당장 쓸 수 있는 여유 시간"],
    관성: ["인정", "이름과 자리", "마음대로 쉬어 가는 자유"],
    인성: ["안정", "믿을 만한 배경과 배움", "빨리 결정하고 움직이는 속도"],
  };
  const ROLE = { 비겁: "실무 전문가", 식상: "크리에이티브", 재성: "대외·영업", 관성: "관리", 인성: "기획·전략" };
  const FAME = { 비겁: "전문성과 사람 모으기", 식상: "말·글·콘텐츠", 재성: "제품과 사람 모으기", 관성: "자격과 전문성", 인성: "전문성과 글" };
  const ROUTE = { 비겁: "친구·동호회 모임", 식상: "취미·모임이나 내가 하는 활동", 재성: "일과 거래로 만나는 자리", 관성: "직장·일로 만나는 자리", 인성: "지인 소개나 윗사람의 연결" };
  const SEASON = (ji) => ([2, 3, 4].includes(ji) ? "봄" : [5, 6, 7].includes(ji) ? "여름" : [8, 9, 10].includes(ji) ? "가을" : "겨울");
  const LV = ["매우 낮음", "낮음", "보통", "높음", "매우 높음"];
  const lvTag = (i) => `<span class="mk" style="color:${["#A8342A", "#A8342A", "#0B3D91", "#1B6E3F", "#1B6E3F"][i]};background:${["#FDE7E4", "#FDE7E4", "#EAF1FF", "#DDF3E6", "#DDF3E6"][i]}">${LV[i]}</span>`;
  const clamp = (v) => Math.max(0, Math.min(4, Math.round(v)));
  const md = (p) => `${p.m}/${p.d}`;
  // 조사 붙이기: 마지막 한글 글자에 받침이 있는지 보고 은/는·이/가·을/를·이에요/예요·으로/로를 골라요
  const lastKo = (s) => { const t = String(s).replace(/<[^>]*>/g, "").replace(/\([^)]*\)/g, "").trim();
    for (let i = t.length - 1; i >= 0; i--) { const k = t.charCodeAt(i); if (k >= 0xac00 && k <= 0xd7a3) return (k - 0xac00) % 28; } return 0; };
  const J = (s, p) => { const b = lastKo(s), has = b !== 0;
    return s + ({ 은: has ? "은" : "는", 이: has ? "이" : "가", 을: has ? "을" : "를", 과: has ? "과" : "와", 예요: has ? "이에요" : "예요", 으로: has && b !== 8 ? "으로" : "로" })[p]; };
  // 세기 점수(-2~6쯤)를 5단계로: 모든 표가 같은 기준을 써요
  const lvOf = (s) => (s >= 4 ? 4 : s >= 3 ? 3 : s >= 1 ? 2 : s >= 0 ? 1 : 0);

  function build(X) {
    const { r, inp, S, T, dg, fav, yong, strong, du, nowIdx, TY, base, dayCol, sipG, sipJ, groupOf, spouseG, spouseLB, topicScore, rateOf,
      wonguk, duTable, line, il, gwiin, sinsal, lk, healthTxt, name, esc, PAL, wRels, maxEl, noneEl, topG, timeTxt, lunar, tti } = X;
    const c = r.sipCount;
    const gc = (g) => T.sipGroup[g].members.reduce((a, m) => a + c[m], 0);
    const elOf = (p) => [S.EL[S.GAN_EL[p.gan]], S.EL[S.JI_EL[p.ji]]];
    const sipTxt = (s) => `${s}(${T.sip[s] ? T.sip[s][1].split(".")[0] : ""})`;
    const N = ((i) => () => ++i)(0);
    const sec = (title, sub, body) => `<div class="sec"><h2><span class="n">${N()}</span>${title}${sub ? ` <small>(${sub})</small>` : ""}</h2>${body}</div>`;
    const P = (t) => `<p style="margin:0 0 10px">${t}</p>`;
    const me = `${r.ilgan.gan}${r.ilgan.el}`;
    const mon = r.pillars.month, monJi = S.JI[mon.ji], season = SEASON(mon.ji), monEl = S.EL[S.JI_EL[mon.ji]];

    // ── 지금 세운(입춘 기준)과 '올해' ──
    const now = new Date(), nowKey = now.getFullYear() * 1e4 + (now.getMonth() + 1) * 100 + now.getDate();
    const key = (p) => p.y * 1e4 + p.m * 100 + p.d;
    const ipOf = (Y) => S.monthsOfYear(Y)[0].start;
    const SY = nowKey < key(ipOf(now.getFullYear())) ? now.getFullYear() - 1 : now.getFullYear();
    const seEnd = (() => { const d = new Date(ipOf(SY + 1).y, ipOf(SY + 1).m - 1, ipOf(SY + 1).d - 1); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; })();
    const spanOf = (Y) => { const ms = S.monthsOfYear(Y), nx = S.monthsOfYear(Y + 1)[0];
      return ms.map((m, i) => { const e = i < 11 ? ms[i + 1].start : nx.start, d = new Date(e.y, e.m - 1, e.d - 1); return { ...m, end: { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() } }; }); };
    const mName = (m) => `${m.jeol}(${m.start.y !== TY ? `${String(m.start.y).slice(2)}년 ` : ""}${md(m.start)}~${md(m.end)})`;
    const E = (e) => `${e}(${HZ[e]})`;

    // ── 뼈대 ──
    const guan = gc("관성"), ins = gc("인성"), sik = gc("식상"), jae = gc("재성"), bi = gc("비겁");
    const joho = season === "여름" ? "수" : season === "겨울" ? "화" : null;
    const johoHeavy = joho && r.ohaeng[joho] === 0;
    const sickEl = maxEl.find((e) => r.ohaeng[e] >= 3) || noneEl[0] || null;
    const sick = sickEl ? (r.ohaeng[sickEl] >= 3 ? `${sickEl}(${HZ[sickEl]}) 기운이 ${r.ohaeng[sickEl]}개로 몰려 있는 것` : `${sickEl}(${HZ[sickEl]}) 기운이 하나도 없는 것`) : "";
    const cure = yong;
    const curD = du.findIndex((d, i) => i >= Math.max(0, nowIdx) && elOf(d).includes(cure));
    const pastCure = du.findIndex((d) => elOf(d).includes(cure));
    const favIn = base.reduce((a, p) => a + elOf(p).filter((e) => fav.has(e)).length, 0);
    const avgDu = du.reduce((a, d) => a + d.score, 0) / du.length;
    const yongAt = base.filter((p) => elOf(p).includes(yong)).map((p) => p.key);
    const yongSocial = yongAt.some((k) => k === "year" || k === "month"), yongSelf = yongAt.some((k) => k === "day" || k === "hour");

    // ── 조직형 · 이름형 ──
    const gwanIn = guan >= 1 && ins >= 1, sikJae = sik >= 1 && jae >= 1, sangGyeon = c["상관"] >= 1 && c["정관"] >= 1;
    const org = guan + ins * 0.5 + (gwanIn ? 1 : 0) + (yongSocial ? 0.5 : 0);
    const nm = sik + jae * 0.5 + (sikJae ? 1 : 0) + (sangGyeon ? 0.5 : 0) + (yongSelf ? 0.5 : 0);
    const diff = org - nm;
    const TYPE = diff >= 1.5 ? "조직형" : diff <= -1.5 ? "이름형" : org >= 2 && nm >= 2 ? "겸업형" : "조직 후 독립형";
    const TYPE_TXT = { 조직형: "오래 버틸수록 직급과 권한이 쌓이는 조직형", 이름형: "처음부터 내 이름·전문성·콘텐츠로 가야 크는 이름형", 겸업형: "조직이라는 바닥을 깔고 내 이름으로 하는 일을 따로 키울 때 가장 좋은 겸업형", "조직 후 독립형": "조직에서 실력과 사람을 쌓은 뒤 어느 시점에 나와야 뜨는 조직 후 독립형" }[TYPE];

    // ── 10년: 일·돈·연애가 처음 강하게 열리는 해 ──
    const yrs = Array.from({ length: 10 }, (_, i) => TY + i).map((Y) => ({ Y, p: S.yearPillar(Y) }));
    const tScore = (k, x) => topicScore(T.topics[k], x.p, x.Y);
    const firstOpen = (k) => { const sc = yrs.map((x) => ({ ...x, ...tScore(k, x) })); const f = sc.find((x) => x.s >= 3) || [...sc].sort((a, b) => b.s - a.s)[0]; return f; };
    const workK = TYPE === "이름형" ? "사업·창업" : "직장·이직";
    const opens = [["일", firstOpen(workK)], ["돈", firstOpen("재물·돈")], ["연애", firstOpen("연애·새 인연")]].sort((a, b) => a[1].Y - b[1].Y || b[1].s - a[1].s);
    const sure = (s) => (s >= 4 ? "높음" : s >= 3 ? "보통" : "낮음");
    const orderLine = opens.map(([k, x]) => `${k}(${x.Y})`).join(" → ");

    // ── 올해 연애 ──
    const loveT = T.topics["연애·새 인연"];
    const tyP = S.yearPillar(TY);
    const ly = topicScore(loveT, tyP, TY);
    const tyMonths = spanOf(TY).filter((m) => key(m.end) >= nowKey);
    const lm = tyMonths.map((m) => ({ m, ...topicScore(loveT, m, TY) })).sort((a, b) => b.s - a.s);
    const loveLv = lvOf(ly.s + (lm[0] && lm[0].s >= 3 ? 1 : 0));
    const lovePct = [15, 30, 50, 65, 80][loveLv];
    const bestLove = lm.filter((x) => x.s > 0).slice(0, 2).map((x) => x.m).sort((a, b) => a.k - b.k);
    const tyGroup = groupOf(sipG(tyP.gan)), tyRel = S.relations([tyP], [dayCol]).filter((x) => x.part === "지지");
    const nextLove = yrs.slice(1).find((x) => tScore("연애·새 인연", x).s >= 3);

    // ── 배우자 별 위치 ──
    const spouseSet = T.sipGroup[spouseG].members;
    const spouseAt = base.flatMap((p) => [p.key !== "day" && spouseSet.includes(sipG(p.gan)) ? `${p.label} 천간` : null, spouseSet.includes(sipJ(p.ji)) ? `${p.label} 지지` : null]).filter(Boolean);
    const spouseHidden = base.some((p) => S.JIJANG[p.ji].some((g) => spouseSet.includes(sipG(g))));
    const dayRels = wRels.filter((x) => x.a.key === "day" || x.b.key === "day");
    const dayChung = dayRels.filter((x) => x.type === "충" || x.type === "형"), dayHap = dayRels.filter((x) => x.type === "합");
    const showsSpouse = spouseAt.some((s) => s.includes("천간"));
    const earlyMarry = spouseAt.some((s) => s.startsWith("연주") || s.startsWith("월주"));
    const marryYears = yrs.map((x) => ({ ...x, ...tScore("결혼·궁합", x) })).filter((x) => x.s >= 3).slice(0, 3);

    // ── 앞으로 5년 ──
    const five = yrs.slice(0, 5).map((x) => {
      const gs = sipG(x.p.gan), js = sipJ(x.p.ji), rel = S.relations([{ ...x.p, key: "seun", label: `${x.Y}년` }], base);
      const ms = spanOf(x.Y).map((m) => ({ m, s: rateOf(m) })).sort((a, b) => b.s - a.s).slice(0, 2).map((o) => o.m).sort((a, b) => a.k - b.k);
      const sc = { 일: tScore(workK, x).s, 돈: tScore("재물·돈", x).s, 연애: tScore("연애·새 인연", x).s, 사람: [groupOf(gs), groupOf(js)].filter((g) => g === "인성" || g === "비겁").length * 2 };
      sc.전체 = rateOf(x.p) * 2 + Math.max(sc.일, 0) + Math.max(sc.돈, 0) + Math.max(sc.연애, 0);
      const change = rel.some((q) => q.type === "충" && (q.b.key === "month" || q.b.key === "day"));
      return { ...x, gs, js, rel, ms, sc, change };
    });
    // 그 영역 점수가 가장 높은 해 (모두 0 이하면 '뚜렷하지 않음')
    const pick = (k) => { const b = [...five].sort((a, b2) => b2.sc[k] - a.sc[k])[0]; return b.sc[k] > 0 ? b.Y : null; };
    const bestY = [...five].sort((a, b) => b.sc.전체 - a.sc.전체)[0].Y;
    const restY = [...five].filter((f) => f.Y !== bestY).sort((a, b) => a.sc.전체 - b.sc.전체)[0].Y;
    const changeY = (five.find((f) => f.change) || {}).Y;
    const yTxt = (y) => (y ? `${y}` : "-");

    // ── 그림 그리기 ──
    const seunNote = TY !== SY
      ? `지금은 <b>${SY}년 ${S.yearPillar(SY).text}년</b> 세운이 <b>${seEnd.y}년 ${seEnd.m}월 ${seEnd.d}일</b>까지 이어져요. 남은 기간이 짧아서, 이 풀이의 '올해'는 입춘(${ipOf(TY).m}/${ipOf(TY).d})부터 시작하는 <b>${TY}년 ${tyP.text}년</b>으로 봐요.`
      : `지금은 <b>${SY}년 ${S.yearPillar(SY).text}년</b> 세운이고, 양력 <b>${seEnd.y}년 ${seEnd.m}월 ${seEnd.d}일</b>까지 이어져요. 세운은 입춘, 월운은 절기 기준이에요.`;
    const checks = [
      ...(r.warn || []),
      r.known ? `태어난 곳 경도에 맞춰 실제 태양 시각으로 ${Math.abs(Math.round(r.corrMin || 0))}분 고쳐서 계산했어요.` : "태어난 시간을 몰라 시주를 비웠어요. 그래서 자녀·말년 자리, 시주에 숨은 배우자 별, 시의 합·충은 볼 수 없어요.",
    ];

    const top3 = `
      <div class="ask" style="line-height:1.75">
      ${P(`먼저 세 가지 답부터 드릴게요. <b>${TY}년 연애가 시작될 가능성은 ${LV[loveLv]}</b>이에요. ${tyGroup ? `올해 천간으로 ${sipTxt(sipG(tyP.gan))}이 들어오고` : ""}${tyRel.length ? ` 배우자 자리(일지)와 ${J(tyRel.map((x) => x.text).join("·"), "이")} 생겨요.` : " 배우자 자리(일지)를 직접 건드리는 글자는 없어요."}`)}
      ${P(`일은 <b>${TYPE}</b>에 가까워요. 직장 별(관성) ${guan}개·공부 별(인성) ${ins}개${gwanIn ? "가 서로 이어지고(관인상생)" : ""}, 재능 별(식상) ${sik}개·재물 별(재성) ${jae}개${sikJae ? "가 서로 이어져요(식상생재)" : "예요"}.`)}
      ${P(`앞으로 10년 동안 운이 열리는 순서는 <b>${orderLine}</b>예요. 아래 풀이가 이 답이 왜 나왔는지 하나씩 보여 드려요.`)}
      </div>`;

    const bone = [
      P(`일간(나 자신을 뜻하는 날의 천간)은 <b>${me}</b>, ${J(il.img, "예요")}. ${season}의 <b>${monJi}월</b>에 태어났고, 월지(태어난 달의 땅 글자)는 계절의 힘을 가장 크게 쥐고 있는 자리라 <b>${monEl}(${HZ[monEl]})</b> 기운이 사주 전체의 바탕색이 돼요.`),
      P(`내 편이 되는 기운이 ${r.strength.deukryeong ? "월지(계절)에서 힘을 받고" : "월지(계절)에서는 힘을 못 받고"}, ${r.strength.deukji ? "일지(내가 앉은 자리)에 뿌리가 있고" : "일지(내가 앉은 자리)에는 뿌리가 약하고"}, 다른 글자 ${r.strength.total}개 중 ${r.strength.support}개가 나를 도와요. 그래서 일간의 힘은 <b>${strong ? "강한 편(신강)" : "부드러운 편(신약)"}</b>으로 봐요.`),
      P(`힘의 균형으로 본 용신(사주를 고르게 해 주는 기운)은 <b>${yong}(${HZ[yong]})</b>이고, 함께 도와주는 기운(희신)은 ${(() => { const h = [...fav].filter((e) => e !== yong).map(E).join("·"); return h ? J(h, "예요") : "따로 없어요"; })()}. 반대로 ${J(EL5.filter((e) => !fav.has(e)).map(E).join("·"), "은")} 지금 균형을 더 치우치게 하는 쪽(기신·구신)이에요.` +
        (joho ? ` ${season}생이라 ${season === "여름" ? "덥고 마른" : "차고 습한"} 사주를 ${J(E(joho), "으로")} ${season === "여름" ? "식혀" : "데워"} 주는 조후(계절 온도 맞추기)도 필요해요.${joho !== yong ? ` 힘의 균형으로 본 용신(${yong})과 계절로 본 용신(${joho})이 달라요. ${johoHeavy ? `사주에 ${joho}가 하나도 없어서 계절 쪽을 더 무겁게 봐요.` : `사주에 ${joho}가 이미 있어서 힘의 균형 쪽을 더 무겁게 봐요.`}` : ""}` : ` ${season}생이라 춥고 더운 치우침은 크지 않아요.`)),
      P(wRels.length ? `원국 안에서는 ${J(wRels.map((x) => `${x.a.label}·${x.b.label}의 <b>${x.text}</b>`).join(", "), "이")} 있어요. ${wRels.some((x) => x.type === "충") ? "부딪히는 자리가 있어서 그 부분은 오래 한 자리에 머물기보다 움직이며 풀리는 흐름이에요." : "서로 끌어당기는 자리가 있어서 그 부분의 일은 사람과 손잡을 때 잘 풀려요."}` : "원국 안에서 서로 강하게 묶이거나 부딪히는 글자는 없어요. 흐름이 순한 대신, 큰 변화는 대운과 세운이 들어올 때 생겨요."),
      P(sick ? `이 사주의 가장 큰 병은 <b>${sick}</b>이에요. 이걸 고르게 해 줄 약은 <b>${cure}(${HZ[cure]})</b>이고, ${curD >= 0 ? `<b>${du[curD].age}세 ${du[curD].text} 대운(${du[curD].year}년~)</b>에 그 약이 들어와요.` : pastCure >= 0 ? `${du[pastCure].age}세 ${du[pastCure].text} 대운에 한 번 들어왔고, 그 뒤로는 세운에서 채워 가야 해요.` : "대운에서 크게 들어오지 않아 해마다 들어오는 세운에서 채워 가야 해요."}` : "오행이 크게 치우치지 않아 뚜렷한 병이 없는 편이에요. 이 경우 대운이 어느 쪽으로 기울이느냐가 더 중요해요."),
      P(`타고난 그릇은 도움 되는 기운이 원국에 ${favIn}글자 있어 <b>${favIn >= 4 ? "잘 짜인 편" : favIn >= 2 ? "보통" : "스스로 채워 가야 하는 편"}</b>이고, 대운의 도움은 10개 대운 평균이 ${avgDu.toFixed(1)}점(5점 만점)으로 <b>${avgDu >= 3.4 ? "큰 편" : avgDu >= 2.6 ? "보통" : "작은 편"}</b>이에요.`),
      `<p style="font-weight:900;color:#0B3D91;margin-top:4px">💙 한 문장으로: ${season}의 ${monJi}월에 선 ${J(`${il.img}(${me})`, "이")} ${J(E(yong), "을")} 만날 때마다 한 단계씩 자라는 인생이에요.</p>`,
    ].join("");

    const monG = sipG(mon.gan), dayJiS = sipJ(r.pillars.day.ji);
    const person = [
      P(il.text),
      P(`처음 보는 사람은 월간에 드러난 <b>${sipTxt(monG)}</b>의 모습을 먼저 봐요. 가까운 사람만 아는 얼굴은 일지(배우자 자리)에 있는 <b>${sipTxt(dayJiS)}</b>이에요. ${monG === dayJiS ? "겉과 속이 같은 편이라 오해가 적어요." : "겉과 속이 달라서, 오래 본 사람일수록 '생각보다 ○○한 사람'이라는 말을 듣기 쉬워요."}`),
      P(topG.n >= 2 ? `가장 센 힘은 <b>${topG.g}(${topG.mean})</b> ${topG.n}개예요. ${topG.much}` : `한 무리가 특별히 세지 않고 고르게 퍼져 있어요. 그중 앞에 서는 건 <b>${topG.g}(${topG.mean})</b>이에요. ${topG.much}`),
      P(`${strong ? `일간이 강하고 나와 같은 기운(비겁)이 ${bi}개라, 경쟁 앞에서 물러서지 않고 위기에도 스스로 밀고 나가요. 그만큼 자기를 조금 크게 보는 쪽으로 기울기 쉬워요.` : `일간이 부드럽고 도와주는 기운이 많지 않아, 위기 앞에서는 한발 물러서 상황을 보며 버텨요. 실력보다 자기를 작게 보는 쪽으로 기울기 쉬워요.`}`),
      P(`재능이 결과가 되려면 ${sik ? `재능 별(식상) ${sik}개를 ${jae ? "재물 별(재성)로 이어 줄 '팔 곳'" : "꾸준히 보여 줄 무대"}이 필요해요.` : `드러난 재능 별(식상)이 없어서, 배운 것을 밖으로 꺼내는 연습이 필요해요.`} 나이가 들수록 ${strong ? "고집은 누그러지고 사람을 품는 힘이 커져요." : "경험이 쌓여 스스로 결정하는 힘이 강해져요."}`),
    ].join("");

    const want = WANT[topG.g];
    const kiG = strong ? "비겁·인성" : "관성·재성";
    const inner = [
      P(`본능적으로 가장 원하는 건 <b>${want[0]}</b>, 곧 ${J(want[1], "예요")}. 가장 센 ${topG.g}이 그쪽을 향하기 때문이에요. 그걸 얻으려다 역설적으로 <b>${J(want[2], "을")}</b> 내려놓게 되기 쉬워요.`),
      P(`스트레스는 주로 ${kiG}의 기운이 넘칠 때 와요. ${strong ? "내 생각대로 안 될 때, 나와 비슷한 사람과 부딪힐 때 지쳐요." : "책임과 평가가 한꺼번에 몰릴 때, 돈 문제를 혼자 떠안을 때 지쳐요."} 풀 때는 도움 되는 기운 ${J(E(yong), "을")} 채우는 쪽이 잘 맞아요. ${J(lk.item, "을")} 곁에 두거나 ${J(lk.dir, "이")} 트인 곳에서 쉬어 보세요.`),
      P(`${topG.n >= 3 ? `${topG.g}이 ${topG.n}개로 몰려 있어, 장점이 지나치면 같은 방식만 고집하다 비슷한 문제가 반복되기 쉬워요.` : "한 기운으로 크게 쏠리지 않아, 같은 문제가 반복되기보다 상황마다 다른 고민이 생기는 편이에요."} 무너졌을 때는 ${ins ? `공부 별(인성)이 ${ins}개 있어 배우고 정리하면서` : `나와 같은 기운(비겁) ${bi}개의 힘으로 몸을 움직이면서`} 다시 일어서요.`),
    ].join("");

    const workYears = yrs.map((x) => ({ ...x, w: tScore("직장·이직", x), b: tScore("사업·창업", x) }));
    const stayY = workYears.filter((x) => x.w.s >= 2).map((x) => x.Y).slice(0, 3);
    const goY = workYears.filter((x) => x.b.s >= 2).map((x) => x.Y).slice(0, 3);
    const clash = [sangGyeon ? "상사와 규정(상관이 정관을 보는 상관견관)" : null, bi >= 3 ? `동료 경쟁(비겁 ${bi}개)` : null, guan >= 3 ? `평가 압박(관성 ${guan}개)` : null].filter(Boolean);
    const career = [
      P(`관성(나를 다스리는 직장·규칙의 별)은 ${guan}개${c["정관"] ? `, 그중 정관 ${c["정관"]}개` : ""}${c["편관"] ? `, 편관 ${c["편관"]}개` : ""}예요. ${gwanIn ? `관이 인(공부·문서)을 낳고 인이 나를 돕는 <b>관인상생</b>이 서서 조직 안에서 직함과 신뢰로 클 힘이 있어요.` : guan ? "관과 인이 이어지지 않아, 조직이 주는 자리가 곧바로 내 힘으로 바뀌지는 않아요." : "관성이 드러나지 않아, 정해진 조직의 직함보다 내 실력으로 자리를 만드는 쪽이에요."}`),
      P(`식상(재능·표현의 별)은 식신 ${c["식신"]}개, 상관 ${c["상관"]}개예요. ${sikJae ? `재능이 곧장 돈이 되는 <b>식상생재</b>가 서요.` : sik ? "재능은 있지만 바로 돈으로 이어지는 연결(재성)이 약해요." : "재능 별이 드러나지 않아, 재능을 파는 길보다 쌓고 맡는 길이 편해요."} ${sangGyeon ? "상관과 정관이 같이 있어, 재능이 윗사람·규칙과 부딪치는 <b>상관견관</b>이 있어요. 조직 안에서는 말과 절차를 한 번 더 다듬어야 해요." : sik && guan ? "식상과 관이 함께 있어도 정면으로 부딪치지는 않아, 둘이 같이 살 수 있어요." : ""}`),
      P(`재성은 ${c["정재"] >= c["편재"] ? `고정 수입 쪽인 정재가 ${c["정재"]}개로 더 많아요` : `판을 키우는 편재가 ${c["편재"]}개로 더 많아요`}. 비겁은 ${bi}개로 ${bi >= 2 && jae >= 1 ? "동업과 팀에서는 힘이 되지만, 돈은 나눠 갖게 되기 쉬워요" : bi >= 2 ? "팀과 동료로 힘이 돼요" : "혼자 움직이는 쪽이 더 편해요"}. 용신 ${J(E(yong), "은")} ${yongAt.length ? yongAt.map((k) => PAL[k]).join("·") + " 자리" : "원국에 드러나지 않은 자리"}에 있어 ${yongSocial && !yongSelf ? "사회(연·월) 쪽에서 힘을 받아요" : yongSelf && !yongSocial ? "나 자신(일·시)의 자리에서 힘을 받아요" : "한쪽으로 정하기 어려워요"}. 인성(학위·자격·소속)은 ${ins >= 3 && !strong ? "나를 살리는 간판이에요" : ins >= 3 ? "많아서 오히려 결정을 늦추는 발목이 될 수 있어요" : ins ? "있으면 도움이 되는 정도예요" : "없어서 간판보다 결과물로 증명하는 쪽이에요"}.`),
      `<div class="tp"><div class="th">🏢 결론: ${TYPE_TXT}</div>
        <div class="mrow"><span class="lb g">버티면 이득</span><span>${stayY.length ? stayY.map((y) => `<b>${y}년</b>`).join(", ") + " — 직장 별·공부 별이 들어와 자리와 신뢰가 쌓이는 해예요" : "앞으로 10년 안에 직장 운이 크게 몰리는 해는 뚜렷하지 않아요"}</span></div>
        <div class="mrow"><span class="lb y">내 이름 걸기 좋은 때</span><span>${goY.length ? goY.map((y) => `<b>${y}년</b>`).join(", ") + " — 재능·재물 별이 들어와 혼자 판을 벌이기 좋은 해예요" : "앞으로 10년 안에는 혼자 판을 벌이기보다 조직 안에서 키우는 편이 나아요"}${goY.length && goY[0] > TY ? ` (${goY[0] - 1 > TY ? `${TY}~${goY[0] - 1}` : TY}년은 아직 이른 때예요)` : ""}</span></div>
        <div class="mrow"><span class="lb b">부딪칠 지점</span><span>${clash.length ? clash.join(", ") : "크게 부딪칠 구조는 없어요. 조직 안에서도 무난하게 지내는 편이에요"}</span></div>
        <p class="tip">💡 조직 안에서는 <b>${ROLE[topG.g]}</b> 역할이 맞고, 내 이름으로 한다면 <b>${J(FAME[topG.g], "으로")}</b> 알려야 해요. ${T.career[topG.g]}</p></div>`,
      P(`하고 싶은 일은 가장 센 ${topG.g}이 가리키는 쪽, 실제로 잘할 일은 용신 ${J(E(yong), "이")} 힘을 받는 쪽, 돈과 자리가 따라오는 일은 ${jae >= guan ? "재성" : "관성"}이 가리키는 쪽이에요. ${topG.g === "재성" || topG.g === "관성" ? "셋이 많이 겹치는 편이라 한 길을 오래 가면 좋아요." : "셋이 조금씩 엇갈려서, 좋아하는 일과 돈이 되는 일을 나눠 두는 것도 방법이에요."} 이름이 알려지기는 ${sik >= 2 || sinsal.some((s) => s.name === "도화살") ? "쉬운 편이에요" : "느리지만 한번 알려지면 오래가는 편이에요"}.`),
    ].join("");

    const earn = clamp((sik + jae) / 1.5), keep = clamp(c["정재"] + (c["겁재"] ? 0 : 1) + (ins ? 1 : 0)), grow = clamp(c["편재"] + (strong ? 1.5 : 0) + (sikJae ? 1 : 0));
    const moneyType = earn >= keep && earn >= grow ? "버는 사람" : keep >= grow ? "지키는 사람" : "기회를 잡는 사람";
    const money = [
      P(`재물 별(재성)은 ${jae}개예요(정재 ${c["정재"]} · 편재 ${c["편재"]}). 일간이 ${strong ? "강해서 들어온 돈을 감당할 힘이 있어요" : "부드러워서 돈이 한꺼번에 많이 들어오면 오히려 짐이 되기 쉬워요"}. ${sikJae ? "재능이 돈을 낳는 식상생재가 서 있고, " : ""}${jae && guan ? "돈이 자리와 명예로 이어지는 재생관도 있어요. " : ""}${c["겁재"] ? `겁재 ${c["겁재"]}개가 있어 사람과 얽힌 돈(빌려주기·동업)으로 새는 구조가 있어요.` : "돈을 나눠 가져가는 겁재는 없어요."}`),
      `<table class="mt"><tr><th>버는 힘</th><th>지키는 힘</th><th>불리는 힘</th></tr><tr><td>${lvTag(earn)}</td><td>${lvTag(keep)}</td><td>${lvTag(grow)}</td></tr></table>`,
      P(`돈은 주로 <b>${topG.g === "식상" ? "전문성과 재능" : topG.g === "재성" ? "사업과 거래" : topG.g === "관성" ? "월급과 직함" : topG.g === "인성" ? "자격과 전문성" : "사람과 내 몸으로 뛰는 일"}</b>의 길로 들어와요. 결국 <b>${moneyType}</b>에 가까워요. ${T.money[jae >= 3 ? 3 : jae >= 1 ? 1 : 0]} 투자 성공이나 재산 규모는 사주로 정할 수 없어요.`),
    ].join("");

    const pp = PERSON[yong], kiEl = EL5.find((e) => !fav.has(e) && r.ohaeng[e] >= 2) || EL5.find((e) => !fav.has(e));
    const people = [
      P(`${bi >= 2 ? `나와 같은 기운(비겁)이 ${bi}개라 몇몇과 깊고 강하게 남는 타입이고, 협력보다 경쟁에서 힘이 나요.` : `비겁이 ${bi}개라 두루 무난하게 호감을 사는 타입이에요.`} ${ins >= 2 ? `공부 별(인성)이 ${ins}개라 도움을 받는 사주예요. 윗사람·선배와의 인연이 특히 좋아요.` : "도움을 기다리기보다 혼자 개척하는 사주에 가까워요."}`),
      P(`나를 돕는 귀인은 <b>${yong}(${HZ[yong]})</b>의 기운을 가진 사람이에요. ${pp.act}이 그런 사람이에요. 반대로 ${kiEl}(${HZ[kiEl]}) 기운이 강한 사람, ${PERSON[kiEl].act}과는 처음엔 끌려도 오래 있으면 지치기 쉬워요.`),
      gwiin.some((g) => g.name === "천을귀인") ? P(`천을귀인이 ${gwiin.find((g) => g.name === "천을귀인").where.join("·")}에 있어, 어려울 때 손을 내밀어 주는 사람이 실제로 나타나는 구조예요.`) : "",
      P((() => { const pY = pick("사람");
        if (pY && pY === changeY) return `<b>${pY}년</b>은 새 사람이 들어오는 동시에 원국과 충이 생겨, 사람이 넓어지면서 정리도 되는 해예요.`;
        return `사람이 넓어지는 해는 ${pY ? `<b>${pY}년</b>` : "앞으로 5년 안에는 뚜렷하지 않고"}${pY ? "이고" : ""}, 인연이 정리되는 해는 ${changeY ? `원국과 충이 생기는 <b>${changeY}년</b>이에요` : "앞으로 5년 안에는 뚜렷하지 않아요"}.`; })()),
    ].join("");

    const love = [
      P(`배우자 별은 ${inp.gender === "남" ? "아내를 뜻하는 재성" : "남편을 뜻하는 관성"}이에요. 원국에 ${spouseAt.length ? `<b>${spouseAt.join(", ")}</b>에 있어요` : spouseHidden ? "겉으로는 없고 지장간(땅 글자 속)에 숨어 있어요" : "드러나지 않아요"}. ${showsSpouse ? "천간에 드러나 있어 마음에 들면 내가 먼저 다가가는 편이에요." : "천간에 드러나지 않아, 먼저 다가가기보다 상대가 다가오길 기다리며 천천히 깊어지는 편이에요."}`),
      P(`배우자 자리인 일지는 <b>${S.JI[r.pillars.day.ji]}</b>이고, 십성으로는 ${J(sipTxt(dayJiS), "예요")}. ${dayChung.length ? `${J(dayChung.map((x) => x.text).join("·"), "으로")} 흔들리고 있어서, 관계가 편해질 즈음 거리를 두고 싶어지는 갈등이 반복되기 쉬워요.` : dayHap.length ? `${J(dayHap.map((x) => x.text).join("·"), "으로")} 다른 자리와 묶여 있어서, 한번 맺은 인연을 오래 붙잡는 힘이 있어요.` : "다른 자리와 크게 부딪히지 않아 관계가 안정되기 쉬운 자리예요."} 본능적으로 끌리는 사람은 가장 센 ${J(topG.g, "을")} 닮은 사람이고, 실제로 인연이 되는 사람은 용신 ${J(E(yong), "을")} 채워 주는 사람이에요.`),
      `<div class="tp"><div class="th">💕 ${TY}년 연애 가능성: ${LV[loveLv]} · 명리학적 체감 ${lovePct}%</div>
        <p>올해 들어오는 글자는 <b>${tyP.text}</b>(${sipG(tyP.gan)}·${sipJ(tyP.ji)})예요. ${ly.why.length ? ly.why.join(", ") + "." : "배우자 별이나 배우자 자리를 직접 움직이는 글자는 약해요."} ${sinsal.some((s) => s.name === "도화살" || s.name === "홍염살") ? "원국에 도화·홍염이 있어 사람을 끄는 힘은 이미 있어요." : ""} 이 수치는 명리 안에서 해마다 비교한 상대 지표일 뿐, 실제 확률이 아니에요.</p>
        <div class="mrow"><span class="lb g">가능성 높은 달</span><span>${bestLove.length ? bestLove.map((m) => `<b>${mName(m)}</b>`).join(", ") : "올해 안에서 뚜렷하게 앞서는 달은 없어요"}</span></div>
        <div class="mrow"><span class="lb y">만나는 경로</span><span>${ROUTE[tyGroup] || "지인 소개"}${tyRel.some((x) => x.type === "합") ? " · 예전 인연이 다시 이어질 수도 있어요" : ""}</span></div>
        <div class="mrow"><span class="lb b">이어지는 방식</span><span>${tyRel.some((x) => x.type === "충") ? "시작은 빠르지만 흔들리기 쉬운 해예요. 서두르지 않는 쪽이 좋아요" : tyRel.some((x) => x.type === "합") ? "시작이 늦어도 오래가는 해예요" : "천천히 알아 가는 해예요"}</span></div>
        ${loveLv <= 1 && nextLove ? `<p class="tip">💡 올해보다 <b>${nextLove.Y}년(${nextLove.p.text})</b>에 연애운이 더 가까이 와요.</p>` : ""}</div>`,
      P(`잘 맞는 사람은 <b>${J(E(yong), "을")}</b> 채워 주는 사람이에요. ${pp.act}이에요. ${pp.fight}. 연락은 ${yong === "토" || yong === "금" ? "정해진 시간에 짧고 분명하게" : yong === "화" ? "자주, 생각날 때마다" : "필요할 때 깊게"} 하는 편이고, 돈은 ${yong === "토" || yong === "금" ? "계획을 세워 함께 모으자고" : "쓸 땐 쓰되 약속한 만큼은 지키자고"} 말하는 사람이에요. 잘 맞는 직업군은 <b>${J(pp.jobs, "예요")}</b>. ${pp.why}. 이 사람이 주는 건 ${yong === "토" || yong === "수" ? "마음의 안정" : yong === "금" ? "현실적인 정리와 경제적인 도움" : "새로운 무대와 활력"}이에요.`),
      P(`반대로 ${kiEl}(${HZ[kiEl]}) 기운이 강한 사람, ${PERSON[kiEl].act}에게는 끌리지만 이미 많은 기운을 더 보태서 나를 소모시키기 쉬워요. 나이 차이·외모·재산은 명식만으로 단정하기 어려워요.`),
      P(`결혼은 ${earlyMarry ? "배우자 별이 연·월(이른 시기의 자리)에 있어 비교적 이른 결혼도 흐름에 맞아요" : "배우자 별이 늦은 자리에 있거나 숨어 있어, 서두르기보다 늦은 결혼이 흐름에 맞아요"}. ${marryYears.length ? `결혼운이 강해지는 해는 ${marryYears.map((x) => `<b>${x.Y}년</b>`).join(", ")}이에요.` : "앞으로 10년 안에 결혼운이 크게 몰리는 해는 뚜렷하지 않아요."} ${dayChung.length ? "일지가 흔들리는 사주라, 결혼은 기존 문제를 함께 풀 사람과 할 때 삶을 채워 줘요." : "일지가 안정된 편이라, 결혼이 삶을 채워 주는 쪽으로 작용하기 쉬워요."}`),
    ].join("");

    const yearCol = r.cols.find((x) => x.key === "year"), monCol = r.cols.find((x) => x.key === "month"), hourCol = r.cols.find((x) => x.key === "hour");
    const ymChung = wRels.some((x) => x.type === "충" && ["year", "month"].includes(x.a.key) && ["year", "month", "day"].includes(x.b.key));
    const family = P(`부모·사회 자리(월주)에는 ${monCol.ganSip}·${monCol.jiSip}, 조상 자리(연주)에는 ${J(`${yearCol.ganSip}·${yearCol.jiSip}`, "이")} 있어요. ${[monCol.ganSip, monCol.jiSip, yearCol.ganSip, yearCol.jiSip].some((s) => s === "정인" || s === "편인") ? "윗자리에 공부 별(인성)이 있어 가족에게 받는 쪽에 가까워요." : [monCol.ganSip, monCol.jiSip].some((s) => /재|겁|비견/.test(s)) ? "윗자리에 재성·비겁이 있어 가족을 짊어지는 쪽에 가까워요." : "가족과는 서로 기대기보다 각자 서는 관계에 가까워요."} ${ymChung ? "연·월과 일 사이에 충이 있어 원가족에서 일찍 독립해 내 삶을 세우는 흐름이에요." : ""} ${hourCol && !hourCol.empty ? `자녀 자리(시주)는 ${J(`${hourCol.ganSip}·${hourCol.jiSip}`, "예요")}.` : "태어난 시간을 몰라 자녀 자리(시주)는 볼 수 없어요."} 사망·질병·불화·자녀 수는 사주로 정하지 않아요.`);

    const energy = P(`${healthTxt} ${joho ? `${joho === "화" ? "겨울" : "여름"}처럼 ${joho === "화" ? "차가운" : "더운"} 계절에 기운이 더 쉽게 떨어지니, 그때는 일정을 조금 비워 두세요.` : ""} ${strong ? "밀어붙이는 힘이 강해 쉬는 때를 놓치기 쉬워요." : "남의 일까지 떠안다가 리듬이 무너지기 쉬워요."} 오행과 몸을 잇는 해석은 전통 명리의 참고일 뿐 의학이 아니에요.`);

    const duRows = du.map((d, i) => {
      const sc = d.score, tag = sc >= 4 ? lvTag(3) : sc >= 3 ? lvTag(2) : lvTag(1);
      return `<tr${i === nowIdx ? ' style="background:#FFF6D6"' : ""}><td>${d.age}~${d.age + 9}세<br><small>${d.year}~</small></td><td class="gz">${d.text}</td><td>${d.ganSip}·${d.jiSip}</td><td>${tag}</td><td>${T.daeunKey[d.ganSip]}${i === nowIdx ? " <b>(지금)</b>" : ""}${i === curD ? " · 병을 고칠 약이 들어와요" : ""}</td></tr>`;
    }).join("");
    // 지금 대운부터 80세 전까지 중에서 가장 오르는 때·쉬어 갈 때를 골라요
    const ahead0 = du.filter((d, i) => i >= Math.max(0, nowIdx) && d.age < 80);
    const ahead = ahead0.length ? ahead0 : du.slice(Math.max(0, nowIdx));
    const peak = [...ahead].sort((a, b) => b.score - a.score)[0], low = [...ahead].sort((a, b) => a.score - b.score)[0];
    const flat = peak.score === low.score;
    const avg = (a) => a.reduce((s, d) => s + d.score, 0) / a.length;
    const early = avg(du.filter((d) => d.age < 30)), mid = avg(du.filter((d) => d.age >= 30 && d.age < 60)), late = avg(du.filter((d) => d.age >= 60 && d.age < 90));
    const bloomTxt = Math.max(early, mid, late) - Math.min(early, mid, late) < 0.4 ? "평생 고르게" : early >= mid && early >= late ? "초년(30세 전)에" : mid >= late ? "중년(30~50대)에" : "말년(60세 뒤)에";
    const flow = `${line}<table class="mt"><tr><th>나이</th><th>대운</th><th>십성</th><th>용신 도움</th><th>이 시기</th></tr>${duRows}</table>` +
      P(`${flat ? "앞으로의 대운은 크게 오르내리지 않고 고른 편이에요." : `앞으로 가장 크게 오르는 때는 <b>${peak.age}세 ${peak.text} 대운</b>, 가장 지키고 쉬어야 하는 때는 <b>${low.age}세 ${low.text} 대운</b>이에요.`} 전체 흐름으로 보면 <b>${bloomTxt}</b> 피는 사주예요. 돈·일·연애의 전성기가 꼭 같은 때일 필요는 없어요.`);

    const orderTbl = `<table class="mt"><tr><th>순서</th><th>영역</th><th>시기</th><th>들어오는 글자와 작용</th><th>확실한 정도</th></tr>${opens.map(([k, x], i) => `<tr><td>${i + 1}</td><td><b>${k}</b></td><td>${x.Y}년<br><small>${x.p.text}년</small></td><td style="text-align:left">${x.why.slice(0, 2).join(", ") || "뚜렷한 작용이 약해요"}</td><td>${sure(x.s)}</td></tr>`).join("")}</table>`;
    const orderStory = P(`${opens[0][0]}이 먼저 열리고 ${opens[1][0]}, ${opens[2][0]} 순서로 이어져요. ${opens[0][1].Y === opens[1][1].Y ? `${opens[0][1].Y}년에는 ${opens[0][0]}과 ${opens[1][0]}이 겹쳐요. ${strong ? "힘이 있는 사주라 서로 힘을 보태요." : "일간이 부드러워 한꺼번에 몰리면 과부하가 되기 쉬우니 하나씩 챙기세요."}` : ""} ${opens.findIndex(([k]) => k === "돈") > opens.findIndex(([k]) => k === "일") ? "일이 먼저 자리를 잡고 그 일이 돈을 부르는 흐름이라, 돈운 전에 무리하게 독립하면 손해 보기 쉬워요." : "돈이 먼저 들어오는 흐름이라, 그 돈을 일의 기반으로 돌려놓을 때 다음 운이 이어져요."}`);

    const fiveHtml = five.map((f) => `<div class="tp"><div class="th">📅 ${f.Y}년 ${f.p.text}년 · ${f.gs}·${f.js}</div>
      <p>한 줄로: <b>${T.yearKey[f.gs]}</b>. ${f.rel.length ? J(f.rel.slice(0, 3).map((q) => `${J(q.b.label, "과")} ${q.text}`).join(", "), "이") + " 생겨요." : "원국과 크게 부딪히는 글자는 없어요."}</p>
      <div class="mrow"><span class="lb g">일·돈·연애</span><span>일 ${lvTag(lvOf(f.sc.일))} 돈 ${lvTag(lvOf(f.sc.돈))} 연애 ${lvTag(f.Y === TY ? loveLv : lvOf(f.sc.연애))}</span></div>
      <div class="mrow"><span class="lb y">중요한 달</span><span>${f.ms.map((m) => `<b>${mName(m)}</b>`).join(", ")}</span></div>
      ${f.change ? `<div class="mrow"><span class="lb b">조심할 일</span><span>월·일 자리와 충이 있어 이사·이직·관계 변화가 생기기 쉬워요. 큰 결정은 하루 더 생각하세요</span></div>` : ""}</div>`).join("") +
      `<table class="mt"><tr><th>가장 좋은 해</th><th>일이 강한 해</th><th>돈이 도는 해</th><th>사람이 넓어지는 해</th><th>연애가 강한 해</th><th>판이 바뀌는 해</th><th>쉬어야 하는 해</th></tr>
      <tr><td>${bestY}</td><td>${yTxt(pick("일"))}</td><td>${yTxt(pick("돈"))}</td><td>${yTxt(pick("사람"))}</td><td>${yTxt(pick("연애"))}</td><td>${yTxt(changeY)}</td><td>${restY}</td></tr></table>
      <p class="tiny" style="margin-top:6px">'-'는 앞으로 5년 안에 그 기운이 뚜렷하게 몰리는 해가 없다는 뜻이에요.</p>`;

    const rate = [
      ["타고난 그릇의 안정성", clamp(favIn / 1.5), `도움 되는 기운 ${favIn}글자`],
      ["재능이 꽃필 가능성", clamp(sik + (sikJae ? 1 : 0)), `식상 ${sik}개${sikJae ? " · 식상생재" : ""}`],
      ["조직 적합도", clamp(org), `관성 ${guan} · 인성 ${ins}${gwanIn ? " · 관인상생" : ""}`],
      ["독립·사업 적합도", clamp(nm), `식상 ${sik} · 재성 ${jae}`],
      ["돈 버는 힘", earn, `식상+재성 ${sik + jae}개`],
      ["돈 모으는 힘", keep, `정재 ${c["정재"]} · 겁재 ${c["겁재"]}`],
      ["인간관계와 귀인", clamp(gwiin.length + (ins ? 1 : 0)), gwiin.length ? gwiin.map((g) => g.name).join("·") : "드러난 귀인 글자 없음"],
      ["이성적 매력", clamp(1 + (sinsal.some((s) => s.name === "도화살") ? 2 : 0) + (sinsal.some((s) => s.name === "홍염살") ? 1 : 0) + (showsSpouse ? 1 : 0)), sinsal.filter((s) => /도화|홍염/.test(s.name)).map((s) => s.name).join("·") || "도화·홍염 없음"],
      [`${TY}년 연애 가능성`, loveLv, ly.why[0] || "배우자 자리 움직임 약함"],
      ["위기 뒤 회복력", clamp((strong ? 2 : 1) + (ins ? 1 : 0)), `${strong ? "신강" : "신약"} · 인성 ${ins}`],
      ["대운이 끌어올려 줄 가능성", clamp((avgDu - 1) ), `대운 평균 ${avgDu.toFixed(1)}점`],
    ];
    const rateTbl = `<table class="mt"><tr><th>항목</th><th>평가</th><th>근거</th></tr>${rate.map(([k, v, w]) => `<tr><td>${k}</td><td>${lvTag(v)}</td><td style="text-align:left">${w}</td></tr>`).join("")}</table><p class="tiny" style="margin-top:6px">명리 안에서의 상대 평가예요. 사람끼리 점수를 비교하는 표가 아니에요.</p>`;

    const qa = [
      ["가장 큰 장점은?", `${topG.g}(${topG.mean})의 힘, 곧 ${J(want[1], "을")} 향해 움직이는 힘이에요.`],
      ["타고난 힘인가, 운의 도움인가?", favIn >= 3 && avgDu < 3 ? "타고난 힘으로 사는 쪽이에요." : avgDu >= 3.4 ? "운의 도움을 크게 받는 쪽이에요." : "타고난 힘과 운의 도움이 비슷하게 섞여 있어요."],
      ["일과 돈의 정점은?", `${flat ? "대운으로는 큰 정점 없이 고르고" : `대운으로는 ${peak.age}세 ${peak.text} 대운이고`}, 앞으로 5년 안에서는 ${pick("일") ? `${pick("일")}년(일)` : "일은 뚜렷한 해 없음"}·${pick("돈") ? `${pick("돈")}년(돈)` : "돈은 뚜렷한 해 없음"}이에요.`],
      ["앞으로 5년 중 가장 좋은 해와 쉬어야 할 해는?", `가장 좋은 해는 ${bestY}년, 쉬어 가야 할 해는 ${restY}년이에요.`],
      ["회사에서 버틸까, 내 이름을 걸까?", `${TYPE}이라, ${TYPE === "조직형" ? `${stayY[0] || TY}년 전후로 자리를 지키며 직함을 쌓는 쪽이 유리해요.` : TYPE === "이름형" ? `${goY[0] || TY}년부터 내 이름으로 판을 여는 쪽이 유리해요.` : TYPE === "겸업형" ? `조직은 지키되 ${goY[0] || TY}년부터 내 이름의 일을 따로 키워 보세요.` : `${stayY[0] || TY}년까지 조직에서 실력을 쌓고 ${goY[0] || TY + 3}년 무렵 나오는 흐름이에요.`}`],
      ["연애·돈·일은 어떤 순서로 오나?", orderLine],
      ["평생 반복해서 조심할 것은?", sick ? `${sick} — ${J(E(yong), "을")} 채우는 습관으로 균형을 잡는 것이 평생 숙제예요.` : "한쪽으로 쏠리지 않는 균형이 장점이라, 그 균형을 깨는 무리한 선택만 피하면 돼요."],
      ["잠재력이 가장 잘 터지는 환경은?", `${E(yong)}의 기운이 있는 곳, ${J(lk.dir, "이")} 트이고 ${lk.color} 빛이 도는 자리예요.`],
      ["이 인생의 가장 큰 역설은?", `${J(want[0], "을")} 가장 원하는 사람이 ${J(want[2], "을")} 내려놓아야 그것을 얻는다는 점이에요.`],
    ];
    const qaHtml = `<div class="adv">${qa.map(([q, a]) => `<div class="a"><div class="ah">❓ ${q}</div><p>${a}</p></div>`).join("")}</div>`;

    const summary = `${esc(name)}님은 ${season}의 ${monJi}월에 태어난 ${J(`${me}(${il.img})`, "으로")}, ${strong ? "스스로 밀고 나가는 힘" : "사람과 환경의 도움을 받아 피는 힘"}을 타고났어요. 앞에 서는 ${topG.g}이 ${J(want[1], "을")} 향하게 하고, ${sick ? `${sick}이 평생의 숙제이며 ` : ""}${J(E(yong), "이")} 들어오는 때마다 한 단계씩 올라서요. 일은 ${TYPE}에 가깝고, 앞으로 10년은 ${orderLine} 순서로 열려요. ${flat ? "앞으로의 대운은 크게 오르내리지 않아 꾸준함이 무기예요." : `앞으로 가장 크게 오르는 때는 ${peak.age}세 ${peak.text} 대운이고, ${low.age}세 대운은 지키고 쉬어 가는 때예요.`} ${J(want[2], "을")} 조금 내려놓을 줄 알 때 ${J(want[0], "이")} 가장 크게 손에 들어오는 인생이에요.`;

    const head = `
  <div class="hd">
    <img class="pf" src="${window.GUIDE_IMG}" alt="운명노트">
    <div class="ttl">
      <span class="brand">[운명노트]</span>
      <h1>중국 샤오홍슈 풀이</h1>
      <div class="sub">${esc(name)}님의 사주를 샤오홍슈 화제 풀이 순서로 · 무료 · 재미용</div>
      <div class="info">
        <b>이름</b><span>${esc(name)}</span>
        <b>성별</b><span>${inp.gender === "남" ? "남성" : "여성"}</span>
        <b>양력</b><span>${r.solar.y}년 ${r.solar.m}월 ${r.solar.d}일 ${timeTxt}</span>
        <b>음력</b><span>${lunar ? `${lunar.y}년 ${lunar.leap ? "윤" : ""}${lunar.m}월 ${lunar.d}일` : "-"}</span>
        <b>띠</b><span>${tti}띠</span>
        <b>일간</b><span>${me} · ${il.img}</span>
      </div>
    </div>
  </div>
  <div class="birthline">중국 샤오홍슈에서 화제가 된 풀이 순서를 따라 운명노트 계산기가 정리했어요 · AI나 선생님이 직접 쓴 글이 아니에요</div>`;

    const body = [
      sec("명식과 대운표", `${r.daeun.forward ? "순행" : "역행"} · 대운 시작 ${r.daeun.su}세`, wonguk + duTable + `<div style="margin-top:10px">${P(seunNote)}${checks.map((t) => `<p class="tiny" style="margin:0 0 4px">· ${t}</p>`).join("")}</div>`),
      sec("먼저 세 가지 답", "", top3),
      sec("이 사주의 뼈대", "월령·뿌리·조후·용신", bone),
      sec("어떤 사람으로 태어났나", "", person),
      sec("속마음 들여다보기", "", inner),
      sec("회사에서 버틸까, 내 이름을 걸까", "가장 자세히", career),
      sec("돈이 들어오고 머무는 방식", "", money),
      sec("사람과 귀인", "", people),
      sec("연애와 결혼", "가장 자세히", love),
      sec("가족", "", family),
      sec("에너지와 생활 균형", "", energy),
      sec("인생의 큰 흐름", "대운", flow),
      sec("연애·돈·일, 무엇이 먼저 오나", `${TY}~${TY + 9}년`, orderTbl + orderStory),
      sec("앞으로 5년", "", fiveHtml),
      sec("한눈에 보는 평가", "", rateTbl + qaHtml),
    ].join("");

    const word = `<div class="word"><h2>✍️ 이 사람의 인생을 한 문단으로 말한다면</h2>
    <p>${summary}</p>
    <p class="more">📌 중국 샤오홍슈에서 화제가 된 풀이 순서를 참고해 운명노트 계산기가 규칙대로 정리한 <b>무료·재미용</b> 풀이예요. 모든 선택은 본인의 판단에 따릅니다.</p>
  </div>`;
    const ft = `<div class="ft">${T.footer}<b>[운명노트] 당신의 운명이 노트에 적혀 있어요</b></div>`;
    return { head, body, word, ft, wordDraft: summary, birthLine: "", name, gender: inp.gender, r, TY, timeTxt, il, tti, xhs: true };
  }
  window.XHS = { build };
})();
