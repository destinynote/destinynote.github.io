/* 약관 페이지의 칸에 config.js의 사업자 정보를 채워 넣어요.
   아직 '[…입력]'처럼 비어 있는 값만 노란색으로 표시하고, 채워진 값은 보통 글자로 보여 줘요. */
document.querySelectorAll("[data-biz]").forEach((el) => {
  const v = window.OK_CONFIG.business[el.dataset.biz] || "";
  el.textContent = v;
  if (v && !v.startsWith("[")) el.classList.remove("fill");
});
