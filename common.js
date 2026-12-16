/* 모든 페이지에 같이 쓰는 위쪽 메뉴·아래쪽 사업자 정보 */

/* 카톡·인스타 같은 앱 안 브라우저는 결과 PDF·사진 저장을 막아요 (꾹 눌러 저장도 안 돼요).
   그래서 신청하기 전(첫 화면·신청서)에 폰 기본 브라우저(크롬·사파리)로 다시 열어요.
   신청 뒤 화면(완료·결과)에서는 옮기지 않아요: 옮기면 신청 내용(이 폰에만 저장)이 안 보여서예요. */
(function () {
  const ua = navigator.userAgent;
  const IN_APP = /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|DaumApps|everytimeApp|Threads/i.test(ua);
  window.okInApp = IN_APP;
  if (!IN_APP) return;
  const afterApply = /success|fail/.test(location.pathname);
  const url = location.href;
  let tried = false;
  try { tried = sessionStorage.getItem("ok_ext") === "1"; sessionStorage.setItem("ok_ext", "1"); } catch (e) {}
  if (/[?&]ext=1/.test(location.search)) tried = false; // 결과 화면의 "다시 신청하러 가기"는 한 번 더 옮겨 봐요
  if (!afterApply && !tried) {
    if (/KAKAOTALK/i.test(ua)) location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(url); // 카톡(안드로이드·아이폰)
    else if (/Android/i.test(ua)) location.href = "intent://" + url.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(url) + ";end"; // 인스타 등(안드로이드)
  }
  // 옮겨지지 않았을 때(아이폰 인스타 등) 위쪽에 안내 띠
  const show = () => {
    if (document.getElementById("inAppBar")) return;
    const bar = document.createElement("div"); bar.id = "inAppBar";
    bar.style.cssText = "position:sticky;top:0;z-index:50;background:#FFF3C4;color:#5A4200;font-size:14px;line-height:1.5;padding:10px 14px;text-align:center;font-weight:700;border-bottom:1px solid #F0D98A";
    bar.innerHTML = afterApply
      ? "📌 지금 인스타·카톡 안에서 보고 계세요. 이 안에서는 PDF·사진 저장이 막혀요.<br>결과는 <b>화면 캡처</b>로 저장해 주세요."
      : "📌 인스타·카톡 안에서는 결과 PDF·사진 저장이 막혀요.<br>오른쪽 위 <b>⋯ 메뉴 → '다른 브라우저로 열기'</b>(인스타: '외부 브라우저에서 열기') 후 신청해 주세요.";
    document.body.prepend(bar);
  };
  if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();

(function () {
  const C = window.OK_CONFIG;
  const won = (n) => n.toLocaleString("ko-KR") + "원";
  window.okWon = won;
  window.okProduct = (id) => C.products.find((p) => p.id === id);
  // 무료 기간이면 손님이 낼 금액은 0원
  window.okFree = !!C.freeMode;
  window.okAmount = (p) => (C.freeMode ? 0 : p.price);
  window.okPriceText = (p) => (!p.price ? "무료" : C.freeMode && !p.testPay ? `무료 (원래 ${won(p.price)})` : won(p.price));
  // 이 상품은 결제 없이 바로 신청돼요 (무료 기간이거나, 늘 무료인 상품). 결제 시험 상품은 무료 기간에도 결제해요
  window.okIsFree = (p) => !p.price || (!!C.freeMode && !p.testPay);
  // 카톡 별명: 이름 + 휴대폰 뒤 4자리 (오픈채팅에서 손님을 알아보는 용도)
  window.okNick = (o) => `${(o.name || "").replace(/\s/g, "")}${(o.phone || "").slice(-4)}`;
  // 신청 내용을 사장님 구글 시트로 보내기 (주소가 비어 있으면 아무것도 안 해요)
  window.okSendOrder = (payload) => {
    if (!C.orderSheetUrl) return false;
    const body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(C.orderSheetUrl, new Blob([body], { type: "text/plain" }))) return true;
    } catch (e) {}
    fetch(C.orderSheetUrl, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body }).catch(() => {});
    return true;
  };

  const top = document.getElementById("top");
  if (top) {
    top.innerHTML = `
      <div class="wrap">
        <a class="logo" href="index.html"><span class="mark">運</span>${C.channelName}</a>
        <nav class="nav">
          <a href="index.html#fortune">오늘의 운세</a>
          <a href="index.html#plans">상담 안내</a>
          <a href="index.html#steps">진행 방법</a>
          <a href="index.html#faq">자주 묻는 질문</a>
        </nav>
        <a class="cta-sm" href="index.html#plans">상담 신청</a>
      </div>`;
  }

  const foot = document.getElementById("foot");
  if (foot) {
    const b = C.business;
    foot.innerHTML = `
      <div class="wrap">
        <div class="logo"><span class="mark">運</span>${C.channelName}</div>
        <div class="links">
          <a href="terms.html">이용약관</a>
          <a href="privacy.html">개인정보처리방침</a>
          <a href="refund.html">환불 규정</a>
          <a href="${C.instagram}" target="_blank" rel="noopener">인스타그램</a>
        </div>
        <div class="biz">
          <span>상호: ${b.name}</span><span>대표: ${b.owner}</span>
          <span>사업자등록번호: ${b.regNo}</span><span>통신판매업 신고번호: ${b.mailOrderNo}</span><br>
          <span>주소: ${b.address}</span><span>전화: ${b.phone}</span><span>이메일: ${b.email}</span>
        </div>
        <p class="disclaim">사주 풀이는 삶을 돌아보는 참고용이에요. 의료·법률·투자 결정은 꼭 전문가와 상의해 주세요.<br>© ${new Date().getFullYear()} ${C.channelName}</p>
      </div>`;
  }
})();
