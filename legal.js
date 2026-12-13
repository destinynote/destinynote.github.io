/* 약관 페이지의 노란 칸에 config.js의 사업자 정보를 채워 넣어요 */
document.querySelectorAll("[data-biz]").forEach((el) => {
  el.textContent = window.OK_CONFIG.business[el.dataset.biz] || "";
});
