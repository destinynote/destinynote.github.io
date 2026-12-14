/* 운명노트 사주 계산기: 계산 부분 (화면과 따로 두어서 검사하기 쉽게 했어요)
   - 절기(입춘·경칩 …)는 매년 같은 날짜로 어림하지 않고, 태양의 위치를 계산해서 정확한 시각을 구해요 (오차 약 15분 이내).
   - 태어난 시각은 한국 표준시 → 실제 태어난 곳의 해 기준 시각(지역 보정)으로 바꿔서 시주와 날짜를 정해요.
   - 일진 기준: 2024-01-01 = 갑자일 (달력으로 확인되는 사실). */
(function (root) {
  "use strict";
  const GAN = "갑을병정무기경신임계".split("");
  const JI = "자축인묘진사오미신유술해".split("");
  const GAN_H = "甲乙丙丁戊己庚辛壬癸".split("");
  const JI_H = "子丑寅卯辰巳午未申酉戌亥".split("");
  const EL = ["목", "화", "토", "금", "수"];
  const GAN_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  const JI_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  // 지지의 음양 (십성 계산은 정기(본기) 천간 기준)
  const JI_MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 자→계, 축→기, 인→갑 …
  const JIJANG = [[8, 9], [9, 7, 5], [4, 2, 0], [0, 1], [1, 9, 4], [4, 6, 2], [2, 5, 3], [3, 1, 5], [4, 8, 6], [6, 7], [7, 3, 4], [4, 0, 8]];
  const SIPSEONG = [["비견", "겁재"], ["식신", "상관"], ["편재", "정재"], ["편관", "정관"], ["편인", "정인"]];
  const UNSEONG = ["장생", "목욕", "관대", "건록", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"];
  const SAENG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
  const JEOL = ["입춘", "경칩", "청명", "입하", "망종", "소서", "입추", "백로", "한로", "입동", "대설", "소한"]; // 인월~축월 시작
  const mod = (a, n) => ((a % n) + n) % n;

  // ── 날짜 ↔ 율리우스일 ──
  function jdn(Y, m, d) {
    const a = Math.floor((14 - m) / 12), y = Y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  }
  function fromJdn(J) {
    const a = J + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 };
  }
  // UTC 시각(율리우스일, 소수) ↔ 연월일시
  const jdUT = (Y, m, d, hours) => jdn(Y, m, d) - 0.5 + hours / 24;
  function jdToParts(jd) {
    const J = Math.floor(jd + 0.5), f = jd + 0.5 - J;
    let mins = Math.round(f * 1440), p = fromJdn(J);
    if (mins >= 1440) { mins -= 1440; p = fromJdn(J + 1); }
    return { ...p, h: Math.floor(mins / 60), mi: mins % 60 };
  }

  // ── 태양의 겉보기 황경 (Meeus 25장, 오차 약 0.01°) ──
  function sunLon(jd) {
    const T = (jd + 69 / 86400 - 2451545.0) / 36525; // UT → TT 약 69초
    const rad = Math.PI / 180;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * rad;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    const om = (125.04 - 1934.136 * T) * rad;
    return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(om), 360);
  }
  // 태양 황경이 target°가 되는 시각(UT 율리우스일)을 guess 근처에서 찾기
  function solarTermJd(target, guess) {
    let jd = guess;
    for (let i = 0; i < 12; i++) {
      const diff = mod(target - sunLon(jd) + 180, 360) - 180;
      jd += diff / 360 * 365.2422;
      if (Math.abs(diff) < 1e-6) break;
    }
    return jd;
  }
  // 어떤 순간 직전/직후의 '절'(월이 바뀌는 절기) 찾기
  function jeolAround(jd) {
    const lon = sunLon(jd);
    const k = Math.floor(mod(lon - 315, 360) / 30); // 0=인월 … 11=축월
    const prevT = mod(315 + 30 * k, 360), nextT = mod(prevT + 30, 360);
    const prev = solarTermJd(prevT, jd - mod(lon - prevT, 360) / 360 * 365.2422);
    const next = solarTermJd(nextT, jd + mod(nextT - lon, 360) / 360 * 365.2422);
    return { k, prev, next, prevName: JEOL[k], nextName: JEOL[(k + 1) % 12] };
  }

  // ── 시간대·서머타임 ──
  // 한국 표준시: 1908-04-01~1911-12-31, 1954-03-21~1961-08-09 은 UTC+8:30, 나머지 UTC+9
  function zoneOffset(Y, m, d) {
    const n = Y * 10000 + m * 100 + d;
    if ((n >= 19080401 && n <= 19111231) || (n >= 19540321 && n <= 19610809)) return 8.5;
    return 9;
  }
  // 한국 서머타임 기간 (시작 시각 이상 ~ 끝 시각 미만, 시계 기준). 출처: IANA 세계 시간대 자료(Asia/Seoul)
  // 2026-12-14: 1948~1951·1955~1960년도 자동 적용으로 바꿈 (이전엔 1987·1988년만 자동, 나머지는 경고만)
  const DST_PERIODS = [
    [1948060100, 1948091300], [1949040300, 1949091100], [1950040100, 1950091000], [1951050600, 1951090900],
    [1955050500, 1955090900], [1956052000, 1956093000], [1957050500, 1957092200], [1958050400, 1958092100],
    [1959050300, 1959092000], [1960050100, 1960091800], [1987051002, 1987101103], [1988050802, 1988100903],
  ];
  const dstKey = (Y, m, d, h) => Y * 1000000 + m * 10000 + d * 100 + h;
  function autoDst(Y, m, d, h) {
    const n = dstKey(Y, m, d, h);
    return DST_PERIODS.some(([s, e]) => n >= s && n < e);
  }
  // 서머타임이 바뀌는 날 앞뒤 하루 안이면 true (그날 기록은 헷갈리기 쉬워서 확인 안내)
  function nearDstChange(Y, m, d) {
    const day = Date.UTC(Y, m - 1, d);
    return DST_PERIODS.some((p) => p.some((n) => {
      const y = Math.floor(n / 1000000), mo = Math.floor(n / 10000) % 100, dd = Math.floor(n / 100) % 100;
      return Math.abs(Date.UTC(y, mo - 1, dd) - day) <= 86400000;
    }));
  }

  // ── 음력 → 양력 ──
  function lunarToSolar(table, Y, m, d, leap) {
    const row = table[Y];
    if (!row) throw new Error("음력은 1900~2049년만 바꿀 수 있어요.");
    const [ny, code] = row;
    const parts = code.match(/L?[01]/g);
    let month = 0, offset = 0, found = false;
    for (const p of parts) {
      const isLeap = p[0] === "L", len = p.endsWith("1") ? 30 : 29;
      if (!isLeap) month++;
      if (month === m && isLeap === !!leap) {
        if (d > len) throw new Error(`음력 ${Y}년 ${leap ? "윤" : ""}${m}월은 ${len}일까지만 있어요.`);
        offset += d - 1; found = true; break;
      }
      offset += len;
    }
    if (!found) throw new Error(leap ? `음력 ${Y}년에는 윤${m}월이 없어요.` : "음력 날짜를 확인해 주세요.");
    const [y0, m0, d0] = ny.split("-").map(Number);
    return fromJdn(jdn(y0, m0, d0) + offset);
  }

  const pillar = (g, j) => ({ gan: g, ji: j, text: GAN[g] + JI[j], hanja: GAN_H[g] + JI_H[j] });
  const sip = (dg, tg) => SIPSEONG[mod(GAN_EL[tg] - GAN_EL[dg], 5)][(dg % 2) === (tg % 2) ? 0 : 1];
  const unseong = (g, j) => UNSEONG[g % 2 === 0 ? mod(j - SAENG_START[g], 12) : mod(SAENG_START[g] - j, 12)];
  const ganzhiIdx = (g, j) => { for (let i = 0; i < 60; i++) if (i % 10 === g && i % 12 === j) return i; return 0; };

  /* 입력
     { y, m, d, hour (0~23 또는 null), minute, gender: "남"|"여", lunar: bool, leap: bool,
       lon: 태어난 곳 경도(없으면 보정 안 함), dst: true|false|"auto", jasi: "next"(자시부터 다음 날) | "yajasi"(자정까지 당일) } */
  function calculate(input, lunarTable) {
    const warn = [];
    let { y, m, d } = input;
    let solar = { y, m, d };
    if (input.lunar) solar = lunarToSolar(lunarTable, y, m, d, input.leap);
    const known = input.hour !== null && input.hour !== undefined && input.hour !== "";
    const hour = known ? Number(input.hour) : 12, minute = known ? Number(input.minute || 0) : 0;

    // 1) 한국 시계 시각 → UTC
    const zone = zoneOffset(solar.y, solar.m, solar.d);
    let dst = input.dst === "auto" || input.dst === undefined ? autoDst(solar.y, solar.m, solar.d, hour) : !!input.dst;
    if ((input.dst === "auto" || input.dst === undefined) && nearDstChange(solar.y, solar.m, solar.d))
      warn.push(`${solar.y}년 ${solar.m}월 ${solar.d}일은 서머타임이 시작·끝나는 날 근처예요. 지금은 '${dst ? "적용" : "적용 안 함"}'으로 계산했어요. 출생 기록이 다르면 서머타임 칸을 직접 골라 주세요.`);
    const jd = jdUT(solar.y, solar.m, solar.d, hour + minute / 60 - zone - (dst ? 1 : 0));

    // 2) 지역 보정: 실제 해 기준 시각 (경도 15°당 1시간)
    const lon = input.lon === null || input.lon === undefined || input.lon === "" ? zone * 15 : Number(input.lon);
    const local = jdToParts(jd + lon / 15 / 24);
    const corrMin = Math.round((lon / 15 - zone - (dst ? 1 : 0)) * 60); // 시계 대비 몇 분 차이

    // 3) 연주·월주: 절기 시각 기준
    const je = jeolAround(jd);
    const ipchun = solarTermJd(315, jdUT(solar.y, 2, 4, 0));
    const sajuYear = jd < ipchun ? solar.y - 1 : solar.y;
    const yIdx = mod(sajuYear - 4, 60);
    const yg = yIdx % 10, yj = yIdx % 12;
    const mj = mod(2 + je.k, 12);
    const mg = mod(((yg % 5) * 2 + 2) + je.k, 10);
    const nearHrs = Math.min(jd - je.prev, je.next - jd) * 24;
    if (nearHrs < 3) warn.push(`태어난 시각이 절기(${jd - je.prev < je.next - jd ? je.prevName : je.nextName}) 바뀌는 시각과 ${nearHrs.toFixed(1)}시간밖에 차이 나지 않아요. 월주${je.k === 0 || je.k === 11 ? "·연주" : ""}가 달라질 수 있으니 만세력으로 한 번 더 확인해 주세요.`);
    if (!known && (jd - je.prev < 1 || je.next - jd < 1)) warn.push("태어난 시간을 모르는데 절기 바뀌는 날이라, 월주가 달라질 수 있어요.");

    // 4) 일주·시주: 지역 보정한 시각 기준
    let dayJ = jdn(local.y, local.m, local.d);
    let hourPillar = null, hj = null;
    if (known) {
      hj = Math.floor((local.h + 1) / 2) % 12;
      const late = local.h === 23; // 23시대 = 자시 시작
      if (late && input.jasi !== "yajasi") dayJ += 1; // 자시부터 다음 날
      const dIdxForHour = mod(dayJ + (late && input.jasi === "yajasi" ? 1 : 0) + 49, 60);
      const hg = mod((dIdxForHour % 10 % 5) * 2 + hj, 10);
      hourPillar = pillar(hg, hj);
      if (local.mi >= 50 && local.h % 2 === 0 || local.mi <= 10 && local.h % 2 === 1)
        warn.push("보정한 시각이 시주 경계에 가까워요(10분 이내). 태어난 시간이 정확한지 확인해 주세요.");
    }
    const dIdx = mod(dayJ + 49, 60);
    const dg = dIdx % 10, dj = dIdx % 12;

    const P = { year: pillar(yg, yj), month: pillar(mg, mj), day: pillar(dg, dj), hour: hourPillar };
    const order = [["hour", "시주"], ["day", "일주"], ["month", "월주"], ["year", "연주"]];

    // 5) 오행 개수, 십성, 12운성, 지장간
    const ohaeng = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    const sipCount = {}; SIPSEONG.flat().forEach((k) => (sipCount[k] = 0));
    const cols = order.map(([key, label]) => {
      const p = P[key];
      if (!p) return { key, label, empty: true };
      ohaeng[EL[GAN_EL[p.gan]]]++; ohaeng[EL[JI_EL[p.ji]]]++;
      const ganSip = key === "day" ? "일간(나)" : sip(dg, p.gan);
      const jiSip = sip(dg, JI_MAIN[p.ji]);
      if (key !== "day") sipCount[ganSip]++;
      sipCount[jiSip]++;
      return {
        key, label, ...p,
        ganEl: EL[GAN_EL[p.gan]], jiEl: EL[JI_EL[p.ji]], ganYang: p.gan % 2 === 0, jiYang: [0, 2, 4, 6, 8, 10].includes(p.ji),
        ganSip, jiSip, unseong: unseong(dg, p.ji),
        jijang: JIJANG[p.ji].map((g) => ({ gan: GAN[g], sip: sip(dg, g) })),
      };
    });

    // 6) 일간 강약 참고 (득령·득지·득세)
    const helps = (el) => el === GAN_EL[dg] || el === mod(GAN_EL[dg] - 1, 5); // 같은 오행이거나 나를 생해 주는 오행
    const deukryeong = helps(JI_EL[mj]), deukji = helps(JI_EL[dj]);
    let support = 0, total = 0;
    cols.forEach((c) => { if (c.empty) return; if (c.key !== "day") { total++; if (helps(GAN_EL[c.gan])) support++; } if (!(c.key === "month" || c.key === "day")) { total++; if (helps(JI_EL[c.ji])) support++; } });
    const deukse = support * 2 >= total;
    const score = [deukryeong, deukji, deukse].filter(Boolean).length;

    // 7) 대운: 양남음녀 순행, 음남양녀 역행. 대운수 = 절기까지 날수 ÷ 3
    const forward = (yg % 2 === 0) === (input.gender === "남");
    const days = forward ? je.next - jd : jd - je.prev;
    const exactYears = days / 3;
    let daeunSu = Math.round(exactYears); if (daeunSu < 1) daeunSu = 1;
    const mIdx = ganzhiIdx(mg, mj);
    const daeun = [];
    for (let i = 1; i <= 10; i++) {
      const idx = mod(mIdx + (forward ? i : -i), 60), g = idx % 10, j = idx % 12;
      const age = daeunSu + (i - 1) * 10;
      daeun.push({ age, year: solar.y + age, ...pillar(g, j), ganSip: sip(dg, g), jiSip: sip(dg, JI_MAIN[j]) });
    }

    // 8) 세운 (올해부터 3년)
    const thisYear = new Date().getFullYear();
    const seun = [0, 1, 2].map((k) => { const Y = thisYear + k, idx = mod(Y - 4, 60), g = idx % 10, j = idx % 12; return { year: Y, ...pillar(g, j), ganSip: sip(dg, g), jiSip: sip(dg, JI_MAIN[j]) }; });

    return {
      input, solar, lunar: input.lunar, known, warn,
      clock: { y: solar.y, m: solar.m, d: solar.d, h: hour, mi: minute }, local, corrMin, zone, dst,
      sajuYear, jeol: { k: je.k, prevName: je.prevName, nextName: je.nextName, prev: jdToParts(je.prev + 9 / 24), next: jdToParts(je.next + 9 / 24) },
      pillars: P, cols, ilgan: { gan: GAN[dg], el: EL[GAN_EL[dg]], yang: dg % 2 === 0 },
      ohaeng, sipCount, strength: { deukryeong, deukji, deukse, support, total, verdict: score >= 2 ? "신강 쪽" : "신약 쪽" },
      daeun: { forward, days, exactYears, su: daeunSu, list: daeun }, seun,
    };
  }

  // ── 양력 → 음력 (보고서에 음력 생일을 함께 적으려고) ──
  function solarToLunar(table, Y, m, d) {
    const J = jdn(Y, m, d);
    for (const ly of [Y, Y - 1]) {
      const row = table[ly]; if (!row) continue;
      const [ny, code] = row, [y0, m0, d0] = ny.split("-").map(Number);
      let off = J - jdn(y0, m0, d0); if (off < 0) continue;
      let month = 0;
      for (const p of code.match(/L?[01]/g)) {
        const isLeap = p[0] === "L", len = p.endsWith("1") ? 30 : 29;
        if (!isLeap) month++;
        if (off < len) return { y: ly, m: month, d: off + 1, leap: isLeap };
        off -= len;
      }
    }
    return null;
  }

  /* ── 신살: 귀인(도와주는 기운)과 살(강한 기운) ──
     흔히 쓰는 기준만 골랐어요. 귀인은 일간 기준, 도화·역마·화개는 연지·일지 기준(삼합), 나머지는 일간·일주 기준. */
  const SAMHAP = (j) => [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]].findIndex((g) => g.includes(j));
  const SINSAL_INFO = {
    "천을귀인": ["귀인", "어려울 때 도와주는 사람이 나타나는 가장 좋은 귀인이에요. 위기에서 손을 내밀어 주는 인연이 많아요."],
    "문창귀인": ["귀인", "글·공부·말솜씨가 좋아요. 배우는 속도가 빠르고 시험·자격증·글쓰기에서 빛나요."],
    "학당귀인": ["귀인", "배움의 복이 있어요. 꾸준히 공부하고 가르치는 일에서 인정받기 쉬워요."],
    "금여록": ["귀인", "배우자 복과 살림의 복이 있어요. 주변의 도움으로 생활이 안정되기 쉬워요."],
    "도화살": ["살", "사람을 끄는 매력이 커요. 인기·연애운이 강하고 사람을 상대하는 일에서 빛나요."],
    "홍염살": ["살", "분위기 있는 매력과 감성이 있어요. 예술·꾸밈·표현하는 일과 잘 맞아요."],
    "역마살": ["살", "움직임이 많은 기운이에요. 이동·출장·이사·해외와 인연이 있고, 돌아다닐수록 일이 풀려요."],
    "화개살": ["살", "혼자 깊이 파고드는 힘이 있어요. 학문·종교·예술·명상과 인연이 깊어요."],
    "양인살": ["살", "칼처럼 강한 추진력이에요. 승부욕과 결단력이 커서, 잘 쓰면 큰일을 해내요. 성급함만 조심하세요."],
    "백호살": ["살", "에너지가 아주 강한 기운이에요. 일을 크게 벌이는 힘이 있으니 건강과 안전을 함께 챙기세요."],
    "괴강살": ["살", "우두머리 기질이에요. 카리스마와 고집이 강해 리더 역할에 잘 맞아요."],
    "공망": ["살", "해당 자리의 기운이 비어 있다는 뜻이에요. 그 부분은 기대를 낮추고 실속을 챙기면 오히려 편해요."],
  };
  function sinsal(r) {
    const P = r.pillars, dg = P.day.gan, dj = P.day.ji;
    const spots = [["year", "연지"], ["month", "월지"], ["day", "일지"], ["hour", "시지"]].filter(([k]) => P[k]);
    const found = {};
    const add = (name, where) => { (found[name] = found[name] || new Set()).add(where); };
    const T = {
      "천을귀인": [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [5, 3], [5, 3]][dg],
      "문창귀인": [[5, 6, 8, 9, 8, 9, 11, 0, 2, 3][dg]],
      "학당귀인": [SAENG_START[dg]],
      "금여록": [[4, 5, 7, 8, 7, 8, 10, 11, 1, 2][dg]],
      "홍염살": [[6, 6, 2, 7, 4, 4, 10, 9, 0, 8][dg]],
      "양인살": dg % 2 === 0 ? [[3, -1, 6, -1, 6, -1, 9, -1, 0, -1][dg]] : [],
    };
    for (const [name, js] of Object.entries(T)) spots.forEach(([k, lab]) => { if (js.includes(P[k].ji)) add(name, lab); });
    // 도화·역마·화개: 연지와 일지 각각 기준, 기준 자리 자신은 빼고
    [["year", P.year.ji], ["day", dj]].forEach(([baseKey, bj]) => {
      const g = SAMHAP(bj);
      const rule = { "도화살": [9, 3, 6, 0][g], "역마살": [2, 8, 11, 5][g], "화개살": [4, 10, 1, 7][g] };
      for (const [name, tj] of Object.entries(rule)) spots.forEach(([k, lab]) => { if (k !== baseKey && P[k].ji === tj) add(name, lab); });
    });
    // 백호살(어느 기둥이든), 괴강살(일주)
    const BAEKHO = ["갑진", "을미", "병술", "정축", "무진", "임술", "계축"];
    [["year", "연주"], ["month", "월주"], ["day", "일주"], ["hour", "시주"]].forEach(([k, lab]) => { if (P[k] && BAEKHO.includes(P[k].text)) add("백호살", lab); });
    if (["경진", "경술", "임진", "임술", "무술"].includes(P.day.text)) add("괴강살", "일주");
    // 공망 (일주 기준)
    const dIdx = ganzhiIdx(dg, dj), j0 = (dIdx - (dIdx % 10)) % 12, gm = [(j0 + 10) % 12, (j0 + 11) % 12];
    spots.forEach(([k, lab]) => { if (k !== "day" && gm.includes(P[k].ji)) add("공망", lab); });
    return Object.keys(SINSAL_INFO).filter((n) => found[n]).map((n) => ({ name: n, kind: SINSAL_INFO[n][0], desc: SINSAL_INFO[n][1], where: [...found[n]] }));
  }

  /* ── 합·충·형: 글자끼리 끌어당기거나(합) 부딪히는(충·형) 관계 ── */
  const GAN_HAP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];       // 갑기 을경 병신 정임 무계
  const GAN_CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9]];             // 갑경 을신 병임 정계
  const JI_HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]; // 자축 인해 묘술 진유 사신 오미
  const JI_CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  const JI_HYEONG = [[2, 5], [5, 8], [1, 10], [10, 7], [0, 3]];  // 인사 사신 축술 술미 자묘
  const JI_BANHAP = [[8, 0], [0, 4], [2, 6], [6, 10], [5, 9], [9, 1], [11, 3], [3, 7]]; // 삼합 중 두 글자(왕지 포함)
  const pairIn = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  // A, B: [{ key, label, gan, ji }] 목록. B가 없으면 A 안에서 서로 비교
  function relations(A, B) {
    const pairs = [];
    if (!B) { for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) pairs.push([A[i], A[j]]); }
    else A.forEach((a) => B.forEach((b) => pairs.push([a, b])));
    const out = [];
    pairs.forEach(([a, b]) => {
      if (pairIn(GAN_HAP, a.gan, b.gan)) out.push({ type: "합", part: "천간", a, b, text: GAN[a.gan] + GAN[b.gan] + "합" });
      if (pairIn(GAN_CHUNG, a.gan, b.gan)) out.push({ type: "충", part: "천간", a, b, text: GAN[a.gan] + GAN[b.gan] + "충" });
      if (pairIn(JI_HAP, a.ji, b.ji)) out.push({ type: "합", part: "지지", a, b, text: JI[a.ji] + JI[b.ji] + "합" });
      else if (pairIn(JI_BANHAP, a.ji, b.ji)) out.push({ type: "합", part: "지지", a, b, text: JI[a.ji] + JI[b.ji] + "반합" });
      if (pairIn(JI_CHUNG, a.ji, b.ji)) out.push({ type: "충", part: "지지", a, b, text: JI[a.ji] + JI[b.ji] + "충" });
      else if (pairIn(JI_HYEONG, a.ji, b.ji)) out.push({ type: "형", part: "지지", a, b, text: JI[a.ji] + JI[b.ji] + "형" });
    });
    return out;
  }
  // 어떤 해(양력 연도)의 세운 간지
  const yearPillar = (Y) => { const idx = mod(Y - 4, 60); return pillar(idx % 10, idx % 12); };
  // 어떤 해의 12달(절기 기준 인월~축월): 시작 날짜와 월 간지
  function monthsOfYear(Y) {
    const yg = mod(Y - 4, 60) % 10, ip = solarTermJd(315, jdUT(Y, 2, 4, 0));
    return Array.from({ length: 12 }, (_, k) => {
      const jd = solarTermJd(mod(315 + 30 * k, 360), ip + 30.44 * k);
      return { k, start: jdToParts(jd + 9 / 24), jeol: JEOL[k], ...pillar(mod((yg % 5) * 2 + 2 + k, 10), mod(2 + k, 12)) };
    });
  }

  const api = { calculate, solarTermJd, sunLon, jdUT, jdToParts, jdn, lunarToSolar, solarToLunar, sinsal, relations, yearPillar, monthsOfYear, GAN, JI, EL, GAN_EL, JI_EL, JI_MAIN, JIJANG, sip };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Saju = api;
})(typeof window !== "undefined" ? window : globalThis);
