/* 모든 페이지에 같이 쓰는 위쪽 메뉴·아래쪽 사업자 정보 */
(function () {
  const C = window.OK_CONFIG;
  const won = (n) => n.toLocaleString("ko-KR") + "원";
  window.okWon = won;
  window.okProduct = (id) => C.products.find((p) => p.id === id);
  // 무료 기간이면 손님이 낼 금액은 0원
  window.okFree = !!C.freeMode;
  window.okAmount = (p) => (C.freeMode ? 0 : p.price);
  window.okPriceText = (p) => (C.freeMode ? `무료 (원래 ${won(p.price)})` : won(p.price));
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
