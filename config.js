/* =========================================================
   운명노트 사이트 설정 파일
   ▶ 바꿀 값은 전부 이 파일에만 있어요. 따옴표 안의 글자만 고치세요.
   ========================================================= */
window.OK_CONFIG = {
  // 채널 이름 (띄어쓰기 없이)
  channelName: "운명노트",

  // ▶ 무료 기간 스위치 (2026-12-14 켬)
  // true  = 모든 상담 무료. 원래 가격은 줄을 긋고 '무료'로 보여 주고, 결제창 없이 바로 신청 완료돼요.
  // false = 원래대로 가격 표시 + 페이앱 결제
  freeMode: true,

  // 페이앱(PayApp) 판매자 아이디 (2026-12-16 토스 대신 페이앱으로 결정)
  // 공개되는 값이에요. 연동 KEY·VALUE·결제 KEY 같은 비밀 값은 여기 절대 적지 않아요 (결제 서버에만).
  payappUserId: "tax8777",

  // 결제 확인 서버 주소 (클라우드플레어 워커)
  // 2026-12-16 클라우드플레어에 올림 (내 컴퓨터 시험 때는 http://localhost:8787)
  paymentServer: "https://oksaju-payment.oksaju-payment.workers.dev",

  // 카카오톡 오픈채팅 주소 (결제 후 상담 안내에 쓰여요)
  kakaoOpenChat: "https://open.kakao.com/o/sa307n1i",

  // 신청 내용을 받을 구글 시트 주소 (Apps Script 웹 앱 주소, https://script.google.com/macros/s/…/exec)
  // 비어 있으면: 손님이 신청 내용을 복사해서 오픈채팅으로 보내는 방식
  // 넣으면: 신청 내용이 시트로 자동으로 오고, 손님은 오픈채팅에 입장만 하면 돼요
  orderSheetUrl: "https://script.google.com/macros/s/AKfycbxcxR88SfIahOa4zJxKuYs45vBDDAt_OCKNCv9efmJ4wd3yZtVWsyU3Aycl1UQ7cUOm/exec",

  // 인스타그램 주소
  instagram: "https://www.instagram.com/",

  // 풀이를 받는 데 걸리는 시간 (안내 문구)
  deliveryTime: "신청 후 3일 이내(주말·공휴일 제외)",

  // 사업자 정보 (전자상거래법상 사이트 아래쪽에 꼭 보여야 해요)
  business: {
    // 2026-12-16 사업자등록증(파주세무서, 2026-12-15 개업) 기준
    name: "기프트넥스바",
    owner: "김상익",
    regNo: "111-32-94003",
    mailOrderNo: "신고 준비 중", // 통신판매업 신고 뒤 신고번호로 바꾸기
    address: "경기도 파주시 와석순환로 380, 616동 905호 (목동동, 해솔마을6단지)",
    phone: "010-5776-1080",
    email: "tax8777@naver.com"
  },

  // 실제 손님 후기 (비어 있으면 후기 칸이 안 보여요. 지어낸 후기는 넣으면 안 돼요)
  // 예) { name: "김*경", tag: "궁합 상담", date: "2027.01.05", text: "후기 내용" },
  reviews: [],

  // 상담 상품 (가격은 숫자만, 원 단위)
  products: [
    {
      // 사장님 결제 시험용 (2026-12-16). 첫 화면·상품 목록에 안 보이고
      // order.html?p=paytest 주소로만 열려요. 무료 기간에도 1,000원 실제 결제가 돼요 (페이앱 최소 금액).
      // 시험 끝나면 이 덩어리를 지우거나 그대로 둬도 손님에겐 안 보여요.
      id: "paytest",
      name: "결제 시험",
      price: 1000,
      hidden: true,
      testPay: true,
      noTopics: true,
      summary: "사장님 결제 시험용이에요.",
      items: []
    },
    {
      // 늘 무료 (유료로 바꿔도 이 상품은 0원). 풀이는 report/xhs.js 가 만들어요
      id: "xhs",
      name: "중국 샤오홍슈 풀이",
      price: 0,
      badge: "무료 · 재미로",
      noTopics: true,
      summary: "중국 샤오홍슈에서 화제가 된 사주 풀이 순서를 따라 내 사주를 정리해 드려요.",
      items: ["먼저 듣는 세 가지 답 (올해 연애·회사 vs 내 이름·운이 오는 순서)", "연애·일·돈·대운·앞으로 5년", "운명노트 계산기가 정리한 재미용 풀이", "PDF·사진 바로 받기"]
    },
    {
      id: "one",
      name: "한 가지 질문 상담",
      price: 5900,
      badge: "가볍게",
      summary: "지금 가장 궁금한 한 가지를 사주로 짚어 드려요.",
      items: ["연애·직장·돈 중 질문 1개", "타고난 기운으로 보는 답변", "PDF·사진 바로 받기 / 카카오톡"]
    },
    {
      id: "newyear",
      name: "2027 신년운세 풀이",
      price: 9900,
      badge: "인기",
      summary: "정미년(2027년) 한 해의 흐름을 달마다 알려 드려요.",
      items: ["한 해 전체 흐름", "달마다 좋은 시기·조심할 시기", "올해 꼭 챙길 한 가지", "PDF·사진 바로 받기 / 카카오톡"]
    },
    {
      id: "love",
      name: "궁합 상담",
      price: 19900,
      badge: "두 사람",
      partner: true,
      summary: "두 사람의 사주를 나란히 놓고 서로 맞는 점과 조심할 점을 알려 드려요.",
      items: ["두 사람의 타고난 기운 비교", "잘 맞는 점·부딪히는 점", "관계를 좋게 하는 한마디", "PDF·사진 바로 받기 / 카카오톡"]
    },
    {
      id: "full",
      name: "종합 사주 상담",
      price: 29900,
      badge: "자세히",
      summary: "타고난 성향부터 10년 흐름까지 한 번에 풀어 드려요.",
      items: ["사주 네 기둥(팔자) 표", "성향·재물·직업·연애 풀이", "10년 단위 큰 흐름(대운)", "PDF·사진 바로 받기 / 카카오톡"]
    }
  ]
};
