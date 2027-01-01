// ---- 0. Non-blocking Google Font Swap ----
const gfont = document.getElementById('gfont-css');
if (gfont instanceof HTMLLinkElement) {
  if (gfont.sheet) gfont.media = 'all';
  else gfont.addEventListener('load', () => { gfont.media = 'all'; }, { once: true });
}

// ---- 1. Multilingual Copy ----
const I18N = {
  vi: {
    s0Kicker: 'Tuy Hòa · Đắk Lắk',
    s0Title: 'Tháp Nghinh Phong',
    s0Sub: 'Nơi đón gió biển Đông giữa quảng trường ven bờ Tuy Hòa.',
    s0Scroll: 'Cuộn xuống',
    s1Kicker: 'Kiến trúc — HUNI architectes, 2021',
    s1Title: 'Đá xếp tầng, chuyện trăm trứng',
    s1Body: 'Lấy cảm hứng từ Gành Đá Đĩa và truyền thuyết Lạc Long Quân – Âu Cơ, hai khối tháp đối xứng vươn lên từ mặt quảng trường đá granite hướng thẳng ra biển.',
    s1Stat1: 'Đỉnh tháp đôi',
    s1Stat2: 'Cột đá lục giác',
    s1Stat3: 'Quảng trường',
    s2Kicker: 'Khe đón gió — Rộng 2m · Dài 15m',
    s2Title: 'Phù điêu đá giữa bản nhạc của gió',
    s2Body: 'Khoảng trống hẹp giữa hai khối tháp đón trọn luồng gió biển tự nhiên. Dọc hai vách đá granite bên trong là những mảng phù điêu liên hoàn chạm khắc lịch sử và văn hóa đất Phú trời Yên.',
    s3Kicker: 'Khi thành phố lên đèn',
    s3Title: 'Ánh sáng bên bờ biển Tuy Hòa',
    s3Body: 'Mỗi tối, hệ thống LED 3D Mapping và laser thắp sáng toàn bộ khối đá giữa nền trời biển đêm. Trải nghiệm sa bàn 3D trực tuyến hoặc mở chỉ đường để ghé thăm trực tiếp.',
    lbl3d: 'Khám phá sa bàn 3D 360°',
    lblDir: 'Chỉ đường đến tháp',
    footerLoc: 'Quảng trường Nghinh Phong (Nguyễn Hữu Thọ – Độc Lập), Phường Tuy Hòa, tỉnh Đắk Lắk · Mở cửa tự do',
    footerCredit: '<strong>Trang web này</strong> là dự án trải nghiệm kiến trúc 3D độc lập do cá nhân thực hiện, <strong>không phải</strong> cổng thông tin chính thức của UBND Phường Tuy Hòa, UBND tỉnh Đắk Lắk hay bất kỳ cơ quan nhà nước nào. Trang không hoạt động như trang tin điện tử tổng hợp hay báo chí.',
    legalHeading: 'Thông báo pháp lý & Miễn trừ trách nhiệm',
    legalMore: 'Xem chi tiết',
    legalClose: 'Đóng',
    legalP1: '<strong>Tư cách chủ thể:</strong> Website này là dự án cá nhân mang tính sáng tạo và giới thiệu trải nghiệm văn hóa – kiến trúc, hoàn toàn độc lập và không đại diện cho cơ quan nhà nước, chính quyền địa phương hay ban quản lý công trình.',
    legalP2: '<strong>Phạm vi nội dung:</strong> Toàn bộ văn bản giới thiệu và mô hình 3D do tác giả tự biên soạn cho mục đích tham khảo phi thương mại; website không dẫn lại tin tức báo chí và không phải là trang thông tin điện tử tổng hợp.',
    legalP3: '<strong>Thông số &amp; Bản quyền:</strong> Thông số kiến trúc tham khảo từ hồ sơ công khai của HUNI architectes (2021); dữ liệu bản đồ 3D sử dụng nguồn mở OpenStreetMap (ODbL) và SRTM. Quyền sở hữu trí tuệ đối với hình ảnh, tư liệu thuộc về các tác giả tương ứng.',
    windPlay: 'Nghe tiếng gió khe tháp',
    windStop: 'Đang phát tiếng gió · Tắt',
    legalP4: '<strong>Hình ảnh minh họa bằng AI:</strong> Các hình ảnh nền trên trang được tái hiện bằng công nghệ AI nhằm minh họa cảnh quan và ánh sáng Tháp Nghinh Phong cho mục đích phi thương mại; một số chi tiết nhỏ (như hoa văn phù điêu) mang tính ước lệ và có thể khác so với thực tế ngoài đời.',
    legalP5: '<strong>Hợp tác &amp; Tiếp nhận phản hồi:</strong> Chủ thể sẵn sàng chỉnh sửa, ghi nhận nguồn bổ sung, gỡ bỏ nội dung hoặc phối hợp bàn giao theo đề nghị hợp pháp của cơ quan có thẩm quyền và chủ sở hữu bản quyền. Liên hệ trực tiếp qua trang tác giả <a href="https://nguyenhoangtin.com" target="_blank" rel="noopener noreferrer">nguyenhoangtin.com</a>.',
  },
  en: {
    s0Kicker: 'Tuy Hoa · Dak Lak',
    s0Title: 'Nghinh Phong Tower',
    s0Sub: 'Where Tuy Hoa meets the ocean breeze along the East Sea.',
    s0Scroll: 'Scroll',
    s1Kicker: 'Architecture — HUNI architectes, 2021',
    s1Title: 'Basalt & Legend',
    s1Body: 'Inspired by Ganh Da Dia and the legend of Lac Long Quan and Au Co, twin staggered stone towers rise from a coastal granite plaza facing the horizon.',
    s1Stat1: 'Twin Peaks',
    s1Stat2: 'Stone Columns',
    s1Stat3: 'Plaza Area',
    s2Kicker: 'Wind Corridor — 2m Wide · 15m Long',
    s2Title: 'Carved Granite in the Sea Breeze',
    s2Body: 'A narrow corridor between the twin towers channels the sea wind into a natural melody, lined with continuous granite bas-reliefs depicting local heritage.',
    s3Kicker: 'After Dusk',
    s3Title: 'Illuminated by the Sea',
    s3Body: 'Every evening, 3D Mapping and laser lighting transform the granite monoliths against the night sky. Explore the 3D diorama online or open directions to visit.',
    lbl3d: 'Explore 3D Diorama 360°',
    lblDir: 'Directions to Tower',
    footerLoc: 'Nghinh Phong Square (Nguyen Huu Tho – Doc Lap), Tuy Hoa Ward, Dak Lak Province · Free Entry',
    footerCredit: '<strong>This website</strong> is an independent personal 3D architectural showcase and is <strong>NOT</strong> an official portal of the Tuy Hoa Ward People’s Committee, Dak Lak Province, or any government agency. This site does not operate as a news aggregator.',
    legalHeading: 'Legal Notice & Disclaimer',
    legalMore: 'Read details',
    legalClose: 'Close',
    legalP1: '<strong>Independent Status:</strong> This website is an independent personal creative project showcasing local architecture and culture. It is not affiliated with or endorsed by any government authority or site management board.',
    legalP2: '<strong>Content Scope:</strong> All introductory text and 3D experiences are self-authored for non-commercial informational showcase; the site does not aggregate or republish press articles.',
    legalP3: '<strong>Credits &amp; Copyright:</strong> Architectural figures reference public information from HUNI architectes (2021); 3D map data uses OpenStreetMap (ODbL) and SRTM. All third-party visual copyrights remain with their respective owners.',
    windPlay: 'Listen to the Wind Corridor',
    windStop: 'Wind Sound Playing · Mute',
    legalP4: '<strong>AI-Generated Illustrations:</strong> Background visuals on this page are recreated using AI for non-commercial illustrative showcase of Tháp Nghinh Phong; fine architectural details (such as bas-relief carvings) are artistic representations and may differ from the actual monument.',
    legalP5: '<strong>Compliance &amp; Contact:</strong> The owner welcomes official attribution updates, content takedown requests, or formal coordination with competent authorities and rights holders. Please contact the author at <a href="https://nguyenhoangtin.com" target="_blank" rel="noopener noreferrer">nguyenhoangtin.com</a>.',
  },
  ko: {
    s0Kicker: '뚜이호아 · 닥락성',
    s0Title: '응인퐁 타워',
    s0Sub: '동해의 바닷바람을 맞이하는 뚜이호아 해변의 상징.',
    s0Scroll: '스크롤',
    s1Kicker: '건축 — HUNI architectes, 2021',
    s1Title: '현무암과 백 개의 알 전설',
    s1Body: '간다디아 주상절리와 락롱꾸언·어우꺼 전설에서 영감을 받아 대칭을 이루는 두 화강암 타워가 바다를 향해 솟아 있습니다.',
    s1Stat1: '타워 높이',
    s1Stat2: '육각 돌기둥',
    s1Stat3: '광장 면적',
    s2Kicker: '바람의 통로 — 폭 2m · 길이 15m',
    s2Title: '바람의 선율 속 화강암 부조',
    s2Body: '두 타워 사이의 좁은 틈으로 바닷바람이 지나가며, 내부 화강암 벽면에는 뚜이호아의 역사와 문화를 새긴 연작 부조가 펼쳐집니다.',
    s3Kicker: '야간 조명',
    s3Title: '밤바다를 밝히는 빛',
    s3Body: '매일 밤 3D 매핑과 레이저 조명이 어우러져 타워를 화려하게 수놓습니다. 3D 디오라마를 체험하거나 길찾기로 직접 방문해 보세요.',
    lbl3d: '3D 디오라마 360° 체험',
    lblDir: '타워 길찾기',
    footerLoc: '닥락성 뚜이호아동 응인퐁 광장 · 무료 개방',
    footerCredit: '<strong>본 웹사이트</strong>는 개인이 제작한 독립 3D 건축 체험 프로젝트이며, 뚜이호아동 인민위원회·닥락성 또는 어떠한 정부 기관의 <strong>공식 포털도 아닙니다</strong>. 본 사이트는 언론·종합 뉴스 포털이 아닙니다.',
    legalHeading: '법적 고지 및 면책 조항',
    legalMore: '자세히 보기',
    legalClose: '닫기',
    legalP1: '<strong>독립 운영 주체:</strong> 본 웹사이트는 지역 건축과 문화를 소개하는 개인 독립 프로젝트로, 정부 기관이나 공식 관리 주체를 대표하지 않습니다.',
    legalP2: '<strong>콘텐츠 범위:</strong> 소개 문구와 3D 체험은 비상업적 참고용으로 직접 작성되었으며, 언론 기사를 재게재하거나 종합 뉴스 서비스를 제공하지 않습니다.',
    legalP3: '<strong>출처 및 저작권:</strong> 건축 수치는 HUNI architectes(2021) 공개 자료를 참고했으며 3D 지도 데이터는 OpenStreetMap(ODbL) 및 SRTM을 사용합니다. 이미지 저작권은 각 원저작자에게 있습니다.',
    windPlay: '바람의 선율 듣기',
    windStop: '바람 소리 재생 중 · 끄기',
    legalP4: '<strong>AI 생성 이미지 안내:</strong> 본 페이지의 배경 이미지는 응인퐁 타워의 풍경과 조명을 비상업적으로 소개하기 위해 AI로 재현한 이미지이며, 부조 문양 등 일부 세부 묘사는 실제 건축물과 다를 수 있습니다.',
    legalP5: '<strong>협력 및 요청 대응:</strong> 관계 기관 또는 저작권자의 정당한 요청이 있을 경우 출처 보완, 콘텐츠 수정·삭제 및 협의에 적극 협조합니다. 작성자 웹사이트 <a href="https://nguyenhoangtin.com" target="_blank" rel="noopener noreferrer">nguyenhoangtin.com</a>로 연락해 주세요.',
  },
};

const prefersReducedMotion = Boolean(
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
);

// ---- 2. Wind Audio Button State ----
let windAudioOn = false;
let isWindSecVisible = false;

function updateWindButtonLabel() {
  const btn = document.getElementById('wind-audio-btn');
  const lbl = document.getElementById('wind-audio-label');
  if (!btn || !lbl) return;
  const lang = document.documentElement.lang || 'vi';
  const t = I18N[lang] || I18N.vi;
  btn.classList.toggle('playing', windAudioOn);
  btn.setAttribute('aria-pressed', String(windAudioOn));
  lbl.textContent = windAudioOn ? t.windStop : t.windPlay;
}

// ---- 3. Live Weather Overlay (Lazy-fetched near #sec-2) ----
const WEATHER_CONFIG = {
  lat: 13.0955,
  lon: 109.3209,
  openWeatherApiKey: '',
};
let liveWindMultiplier = 1.0;
let cachedWeather = null;
let weatherFetched = false;

const COMPASS = {
  vi: ['B', 'ĐB', 'Đ', 'ĐN', 'N', 'TN', 'T', 'TB'],
  en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  ko: ['북', '북동', '동', '남동', '남', '남서', '서', '북서'],
};

const WMO_TEXT = {
  0: { vi: 'Trời quang, nắng đẹp', en: 'Clear sky', ko: '맑음', kind: 'sun' },
  1: { vi: 'Ít mây, nắng nhẹ', en: 'Mainly clear', ko: '대체로 맑음', kind: 'sun' },
  2: { vi: 'Mây rải rác', en: 'Partly cloudy', ko: '구름 조금', kind: 'partly' },
  3: { vi: 'Nhiều mây', en: 'Overcast', ko: '흐림', kind: 'cloud' },
  45: { vi: 'Sương mù nhẹ ven biển', en: 'Coastal mist', ko: '안개', kind: 'cloud' },
  48: { vi: 'Sương mù dày', en: 'Dense fog', ko: '짙은 안개', kind: 'cloud' },
  51: { vi: 'Mưa phùn nhẹ', en: 'Light drizzle', ko: '이슬비', kind: 'rain' },
  53: { vi: 'Mưa phùn vừa', en: 'Drizzle', ko: '보통 이슬비', kind: 'rain' },
  61: { vi: 'Mưa nhẹ', en: 'Light rain', ko: '약한 비', kind: 'rain' },
  63: { vi: 'Mưa vừa', en: 'Moderate rain', ko: '비', kind: 'rain' },
  65: { vi: 'Mưa to', en: 'Heavy rain', ko: '강한 비', kind: 'rain' },
  80: { vi: 'Mưa rào thoáng qua', en: 'Passing showers', ko: '소나기', kind: 'rain' },
  95: { vi: 'Có dông ven biển', en: 'Coastal thunderstorm', ko: '뇌우', kind: 'rain' },
};

function getWeatherSvg(kind) {
  if (kind === 'sun') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';
  }
  if (kind === 'rain') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 15.5h11a3.5 3.5 0 0 0 .5-6.96A5.5 5.5 0 0 0 7.2 7.2 4 4 0 0 0 6.5 15.5Z"/><path d="M9 18.5l-1 2.5M13 18.5l-1 2.5M17 18.5l-1 2.5"/></svg>';
  }
  if (kind === 'cloud') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 17h11a3.5 3.5 0 0 0 .5-6.96A5.5 5.5 0 0 0 7.2 8.7 4 4 0 0 0 6.5 17Z"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="9.5" r="3.2"/><path d="M9.5 3.5v1.4M3.5 9.5h1.4M5.3 5.3l1 1M13.7 5.3l-1 1"/><path d="M8.5 18.5h9a3 3 0 0 0 .4-5.97A4.5 4.5 0 0 0 9.1 11.4a3.3 3.3 0 0 0-.6 7.1Z"/></svg>';
}

function degToCompass(deg, lang) {
  const arr = COMPASS[lang] || COMPASS.vi;
  return arr[Math.round(((deg % 360) / 45)) % 8];
}

function renderCachedWeather(lang) {
  const strip = document.getElementById('weather-strip');
  if (!cachedWeather) {
    if (strip) strip.hidden = true;
    return;
  }
  if (strip) strip.hidden = false;
  const curLang = lang || document.documentElement.lang || 'vi';
  const w = cachedWeather;
  document.getElementById('w-icon').innerHTML = getWeatherSvg(w.kind || 'partly');
  document.getElementById('w-temp').textContent = `${Math.round(w.temp)}°C`;
  const dir = degToCompass(w.windDeg || 45, curLang);
  document.getElementById('w-wind-val').textContent = `${dir} ${Math.round(w.windKmh)} km/h`;
  const desc = typeof w.desc === 'object' ? (w.desc[curLang] || w.desc.vi) : w.desc;
  document.getElementById('w-icon').setAttribute('title', desc);
  liveWindMultiplier = Math.max(0.75, Math.min(2.1, (w.windKmh || 15) / 16));
}

async function fetchTowerWeather() {
  if (weatherFetched) return;
  weatherFetched = true;
  const lang = document.documentElement.lang || 'vi';
  const now = new Date();
  const timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  if (WEATHER_CONFIG.openWeatherApiKey && WEATHER_CONFIG.openWeatherApiKey.trim()) {
    try {
      const owLang = lang === 'ko' ? 'kr' : (lang === 'en' ? 'en' : 'vi');
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${WEATHER_CONFIG.lat}&lon=${WEATHER_CONFIG.lon}&units=metric&lang=${owLang}&appid=${encodeURIComponent(WEATHER_CONFIG.openWeatherApiKey.trim())}`;
      const res = await fetch(url);
      if (res.ok) {
        const d = await res.json();
        const mainId = d.weather && d.weather[0] ? d.weather[0].id : 800;
        const kind = mainId < 700 ? 'rain' : (mainId === 800 ? 'sun' : (mainId <= 802 ? 'partly' : 'cloud'));
        cachedWeather = {
          provider: 'openweather',
          temp: d.main.temp,
          windKmh: (d.wind && d.wind.speed ? d.wind.speed : 4.2) * 3.6,
          windDeg: d.wind && typeof d.wind.deg === 'number' ? d.wind.deg : 60,
          desc: d.weather && d.weather[0] ? d.weather[0].description : 'Trời quang',
          kind,
          timeStr,
        };
        renderCachedWeather(lang);
        return;
      }
    } catch { /* fall through to zero-key live fallback */ }
  }

  try {
    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${WEATHER_CONFIG.lat}&longitude=${WEATHER_CONFIG.lon}&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&timezone=Asia%2FHo_Chi_Minh`;
    const res = await fetch(omUrl);
    if (res.ok) {
      const d = await res.json();
      const c = d.current || {};
      const wmo = WMO_TEXT[c.weather_code] || WMO_TEXT[2];
      cachedWeather = {
        provider: 'openmeteo',
        temp: c.temperature_2m ?? 27,
        windKmh: c.wind_speed_10m ?? 16,
        windDeg: c.wind_direction_10m ?? 65,
        desc: { vi: wmo.vi, en: wmo.en, ko: wmo.ko },
        kind: wmo.kind,
        timeStr,
      };
      renderCachedWeather(lang);
      return;
    }
  } catch { /* keep strip hidden offline */ }

  cachedWeather = null;
  renderCachedWeather(lang);
}

// ---- 4. Language Switching ----
function setLanguage(lang) {
  const t = I18N[lang] || I18N.vi;
  document.documentElement.lang = lang;
  document.getElementById('s0-kicker').textContent = t.s0Kicker;
  document.getElementById('s0-title').textContent = t.s0Title;
  document.getElementById('s0-sub').textContent = t.s0Sub;
  document.getElementById('s0-scroll').textContent = t.s0Scroll;
  document.getElementById('s1-kicker').textContent = t.s1Kicker;
  document.getElementById('s1-title').textContent = t.s1Title;
  document.getElementById('s1-body').textContent = t.s1Body;
  document.getElementById('s1-stat1').textContent = t.s1Stat1;
  document.getElementById('s1-stat2').textContent = t.s1Stat2;
  document.getElementById('s1-stat3').textContent = t.s1Stat3;
  document.getElementById('s2-kicker').textContent = t.s2Kicker;
  document.getElementById('s2-title').textContent = t.s2Title;
  document.getElementById('s2-body').textContent = t.s2Body;
  document.getElementById('s3-kicker').textContent = t.s3Kicker;
  document.getElementById('s3-title').textContent = t.s3Title;
  document.getElementById('s3-body').textContent = t.s3Body;
  document.getElementById('lbl-3d').textContent = t.lbl3d;
  document.getElementById('lbl-dir').textContent = t.lblDir;
  document.getElementById('footer-loc').textContent = t.footerLoc;
  document.getElementById('footer-credit').innerHTML = t.footerCredit;
  document.getElementById('legal-heading').textContent = t.legalHeading;
  document.getElementById('legal-open-btn').textContent = t.legalMore;
  document.getElementById('legal-modal-title').textContent = t.legalHeading;
  document.getElementById('legal-close-btn').textContent = t.legalClose;
  document.getElementById('legal-p1').innerHTML = t.legalP1;
  document.getElementById('legal-p2').innerHTML = t.legalP2;
  document.getElementById('legal-p3').innerHTML = t.legalP3;
  document.getElementById('legal-p4').innerHTML = t.legalP4;
  document.getElementById('legal-p5').innerHTML = t.legalP5;
  updateWindButtonLabel();
  renderCachedWeather(lang);

  document.querySelectorAll('.lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});

// ---- 5. Smooth Anchor Navigation & Chapter Rail / Reveal Observers ----
const chapters = Array.from(document.querySelectorAll('.chapter'));
const railBtns = Array.from(document.querySelectorAll('.rail-btn'));

function smoothScrollToTarget(targetEl) {
  if (!targetEl) return;
  targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

railBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    smoothScrollToTarget(document.getElementById(btn.dataset.target));
  });
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href')?.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (target) {
      e.preventDefault();
      smoothScrollToTarget(target);
    }
  });
});

const revealObs = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      const content = entry.target.querySelector('.reveal');
      if (content) content.classList.add('in-view');
      revealObs.unobserve(entry.target);
    }
  }
}, { threshold: 0.15 });

const railObs = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      const idx = chapters.indexOf(entry.target);
      if (idx !== -1) {
        railBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
      }
    }
  }
}, { rootMargin: '-40% 0px -40% 0px' });

chapters.forEach((ch) => {
  revealObs.observe(ch);
  railObs.observe(ch);
});

// ---- 6. Cached-Layout 1:1 GPU Parallax (zero getBoundingClientRect in scroll/rAF) ----
const layoutCache = new Map();
let viewportHeight = window.innerHeight || 800;

function refreshLayoutCache() {
  viewportHeight = window.innerHeight || 800;
  for (const ch of chapters) {
    layoutCache.set(ch, {
      top: ch.offsetTop,
      width: ch.clientWidth,
      height: ch.offsetHeight || viewportHeight,
    });
  }
}

const bgItems = Array.from(document.querySelectorAll('.bg-img, .night-led-fx')).map((el) => ({
  el,
  sec: el.closest('.chapter'),
  speed: Math.max(-0.18, Math.min(0.18, parseFloat(el.dataset.speed) || -0.15)),
  zoomAmt: Math.min(0.04, parseFloat(el.dataset.zoom) || 0.03),
}));

const sweepItems = Array.from(document.querySelectorAll('.light-sweep')).map((el) => ({
  el,
  sec: el.closest('.chapter'),
  sweep: parseFloat(el.dataset.sweep) || 70,
}));

let parallaxRaf = 0;

function stepParallax() {
  parallaxRaf = 0;
  if (prefersReducedMotion) return;
  const scrollY = window.scrollY;
  const vh = viewportHeight;

  for (let i = 0; i < bgItems.length; i++) {
    const item = bgItems[i];
    const box = item.sec ? layoutCache.get(item.sec) : null;
    if (!box) continue;
    const top = box.top - scrollY;
    const bottom = top + box.height;
    if (bottom < -vh * 0.4 || top > vh * 1.4) continue;

    const maxShift = box.height * 0.08;
    const centerOffset = (top + box.height * 0.5) - (vh * 0.5);
    const y = Math.max(-maxShift, Math.min(maxShift, centerOffset * item.speed));
    const progress = Math.max(0, Math.min(1, 1 - (top + box.height) / (vh + box.height)));
    const scale = 1.02 + progress * item.zoomAmt;

    item.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
  }

  for (let i = 0; i < sweepItems.length; i++) {
    const item = sweepItems[i];
    const box = item.sec ? layoutCache.get(item.sec) : null;
    if (!box) continue;
    const top = box.top - scrollY;
    const bottom = top + box.height;
    if (bottom < -vh * 0.4 || top > vh * 1.4) continue;

    const progress = (vh - top) / (vh + box.height);
    const x = (progress - 0.5) * item.sweep;
    item.el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
  }
}

function onScroll() {
  if (!parallaxRaf) {
    parallaxRaf = window.requestAnimationFrame(stepParallax);
  }
}

// ---- 7. Page 2: Real Tháp Nghinh Phong Twin-Tower 3D Assembly ----
function parseTowerChunks(THREE, buffer) {
  const view = new DataView(buffer);
  if (view.byteLength < 36) return null;
  const magic = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3),
  );
  if (magic !== 'NPT1' || view.getUint32(4, true) !== 1) return null;

  const chunkCount = view.getUint32(8, true);
  const minX = view.getFloat32(12, true);
  const minY = view.getFloat32(16, true);
  const minZ = view.getFloat32(20, true);
  const spanX = view.getFloat32(24, true) - minX;
  const spanY = view.getFloat32(28, true) - minY;
  const spanZ = view.getFloat32(32, true) - minZ;

  let metaOff = 36;
  const meta = [];
  for (let i = 0; i < chunkCount; i++) {
    if (metaOff + 24 > view.byteLength) return null;
    meta.push({
      towerId: view.getUint8(metaOff),
      tier: view.getUint8(metaOff + 1),
      colIdx: view.getUint8(metaOff + 2),
      flags: view.getUint8(metaOff + 3),
      vertCount: view.getUint32(metaOff + 4, true),
      triCount: view.getUint32(metaOff + 8, true),
      cx: view.getFloat32(metaOff + 12, true),
      cy: view.getFloat32(metaOff + 16, true),
      cz: view.getFloat32(metaOff + 20, true),
    });
    metaOff += 24;
  }

  let dataOff = metaOff;
  const chunks = [];
  const inv65535 = 1 / 65535;
  for (let i = 0; i < meta.length; i++) {
    const m = meta[i];
    const posCount = m.vertCount * 3;
    const idxCount = m.triCount * 3;
    const posBytes = posCount * 2;
    const idxBytes = idxCount * 2;
    if (dataOff + posBytes + idxBytes > view.byteLength) return null;

    const positions = new Float32Array(posCount);
    for (let v = 0; v < m.vertCount; v++) {
      const base = dataOff + v * 6;
      const j = v * 3;
      positions[j] = minX + view.getUint16(base, true) * inv65535 * spanX - m.cx;
      positions[j + 1] = minY + view.getUint16(base + 2, true) * inv65535 * spanY - m.cy;
      positions[j + 2] = minZ + view.getUint16(base + 4, true) * inv65535 * spanZ - m.cz;
    }
    dataOff += posBytes;

    const indices = new Uint16Array(idxCount);
    for (let k = 0; k < idxCount; k++) {
      indices[k] = view.getUint16(dataOff + k * 2, true);
    }
    dataOff += idxBytes;

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setIndex(new THREE.BufferAttribute(indices, 1));
    geom.computeVertexNormals();
    chunks.push({ ...m, geom });
  }
  return chunks;
}

function createWindGapGlowTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const hGrad = ctx.createLinearGradient(0, 0, c.width, 0);
  hGrad.addColorStop(0, 'rgba(232, 190, 130, 0)');
  hGrad.addColorStop(0.5, 'rgba(255, 224, 172, 1)');
  hGrad.addColorStop(1, 'rgba(232, 190, 130, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, c.height);
  vGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  vGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.95)');
  vGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  return new THREE.CanvasTexture(c);
}

function initArch3DObject(THREE) {
  const canvas = document.getElementById('arch-3d-canvas');
  const archSec = document.getElementById('sec-1');
  if (!canvas || !archSec) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const initBox = layoutCache.get(archSec);
  const initW = (initBox ? initBox.width : (canvas.clientWidth || archSec.clientWidth)) || 1;
  const initH = Math.max(1, initBox ? initBox.height : (canvas.clientHeight || archSec.clientHeight));
  renderer.setSize(initW, initH, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 100);
  camera.position.set(0, 0.35, 11.2);

  scene.add(new THREE.HemisphereLight(0x9ec5f8, 0x3b2c1d, 1.15));
  scene.add(new THREE.AmbientLight(0xdce7f5, 0.35));
  const keyLight = new THREE.DirectionalLight(0xffd7a8, 2.75);
  keyLight.position.set(5, 7, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 2.1);
  rimLight.position.set(-7, 4, -5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xf3d29b, 1.15);
  fillLight.position.set(-3, -2, 7);
  scene.add(fillLight);

  const sculpture = new THREE.Group();
  scene.add(sculpture);

  let baseSculptureY = 0.12;
  function positionSculpture(widthOverride) {
    const box = layoutCache.get(archSec);
    const secW = widthOverride || (box ? box.width : archSec.clientWidth) || window.innerWidth;
    const isDesktop = secW >= 900;
    sculpture.position.x = isDesktop ? 2.65 : 0;
    baseSculptureY = isDesktop ? 0.12 : 0.22;
    sculpture.position.y = baseSculptureY;
    sculpture.scale.setScalar(isDesktop ? 1.08 : 0.74);
  }
  positionSculpture(initW);

  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0x4b5c74,
    roughness: 0.44,
    metalness: 0.28,
    flatShading: true,
    side: THREE.FrontSide,
  });

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xf0c98d,
    transparent: true,
    opacity: 0.52,
  });

  const gapGlowTex = createWindGapGlowTexture(THREE);
  const gapGlowMat = new THREE.MeshBasicMaterial({
    map: gapGlowTex || undefined,
    color: 0xffd596,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const gapGlowPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 4.4), gapGlowMat);
  gapGlowPlane.position.set(0, -0.05, -0.35);
  sculpture.add(gapGlowPlane);

  const gapLight = new THREE.PointLight(0xffcf86, 0, 5.8, 1.6);
  gapLight.position.set(0, -0.3, -0.2);
  sculpture.add(gapLight);

  const animatedChunks = [];
  let maxTier = 11;
  let chunksReady = false;
  let disposed = false;

  let targetMX = 0, targetMY = 0, curMX = 0, curMY = 0;
  let smoothExit = 0;
  let isVisible = false;
  let rafId = null;
  let dropTimer = 0;
  let lastTime = performance.now();

  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const easeInQuad = (x) => x * x;

  function applyAnimation() {
    const dropDuration = 0.58;
    const flySpan = 0.48;
    let activeMotion = 0;

    for (let i = 0; i < animatedChunks.length; i++) {
      const c = animatedChunks[i];
      const introRaw = Math.max(0, Math.min(1, (dropTimer - c.dropDelay) / dropDuration));
      const introEased = easeOutCubic(introRaw);
      const introInv = 1 - introEased;

      const flyRaw = Math.max(0, Math.min(1, (smoothExit - c.flyStart) / flySpan));
      const flyEased = easeInQuad(flyRaw);

      if (introInv > 0.01 || flyEased > 0.01) activeMotion = 1;

      const splay = introInv * 0.24 + flyEased * 0.48;
      const dropY = introInv * (3.1 + c.tier * 0.36);
      const flyY = flyEased * (5.2 + (maxTier - c.tier) * 0.42);
      const tilt = introInv * 0.14 + flyEased * 0.26;

      c.group.position.set(
        c.restX + c.outX * splay,
        c.restY + dropY + flyY,
        c.restZ + c.outZ * splay,
      );
      c.group.rotation.set(
        c.randRotX * tilt,
        c.randRotY * tilt,
        c.randRotZ * tilt,
      );
      const s = introRaw > 0.001 ? Math.max(0.72, 0.78 + introEased * 0.22) * (1 - flyEased * 0.1) : 0.001;
      c.group.scale.setScalar(s);
      c.group.visible = introRaw > 0.001 && flyRaw < 0.999;
    }

    edgeMat.opacity = activeMotion ? 0.66 : 0.52;

    const glowVis = Math.max(0, Math.min(1, (dropTimer - 0.95) / 0.75)) * Math.max(0, 1 - smoothExit * 2.4);
    gapGlowMat.opacity = 0.52 * glowVis;
    gapLight.intensity = 3.2 * glowVis;

    sculpture.rotation.y = -0.34 + Math.sin(dropTimer * 0.28) * 0.48 + curMX * 0.42;
    sculpture.rotation.x = 0.13 + curMY * 0.12;
    sculpture.position.y = baseSculptureY + Math.sin(dropTimer * 1.1) * 0.06 * (1 - smoothExit);
  }

  fetch('/media/nghinh-phong-towers.bin')
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((buffer) => {
      if (disposed || !buffer) return;
      const parsed = parseTowerChunks(THREE, buffer);
      if (!parsed || !parsed.length) return;

      let localMaxTier = 1;
      for (let i = 0; i < parsed.length; i++) {
        if (parsed[i].tier > localMaxTier) localMaxTier = parsed[i].tier;
      }
      maxTier = localMaxTier;

      for (let i = 0; i < parsed.length; i++) {
        const ch = parsed[i];
        const group = new THREE.Group();
        const mesh = new THREE.Mesh(ch.geom, basaltMat);
        const edgesGeo = new THREE.EdgesGeometry(ch.geom, 24);
        const lines = new THREE.LineSegments(edgesGeo, edgeMat);
        group.add(mesh);
        group.add(lines);
        sculpture.add(group);

        const colIdx = ch.colIdx || 0;
        const seed = (colIdx * 13 + ch.tier * 7 + ch.towerId * 5) % 19;
        const nSeed = seed / 18 - 0.5;
        const sideSign = ch.towerId === 0 ? -1 : 1;
        // Base course (tier 0) ripples stone-by-stone from inner peak outward;
        // upper hexagonal stone courses stack clearly layer-by-layer bottom-to-top.
        const dropDelay = ch.tier === 0
          ? colIdx * 0.011
          : 0.26 + ch.tier * 0.13 + (colIdx % 8) * 0.02;
        const flyStart = ((maxTier - ch.tier) / (maxTier + 1)) * 0.44 + (colIdx % 6) * 0.014;
        animatedChunks.push({
          group,
          tier: ch.tier,
          colIdx,
          restX: ch.cx,
          restY: ch.cy,
          restZ: ch.cz,
          outX: sideSign * (0.42 + Math.abs(ch.cx) * 0.45),
          outZ: ch.cz * 0.55,
          randRotX: nSeed * 0.65,
          randRotY: sideSign * (0.3 + Math.abs(nSeed) * 0.5),
          randRotZ: (((seed * 3) % 19) / 18 - 0.5) * 0.55,
          dropDelay,
          flyStart,
        });
      }

      dropTimer = prefersReducedMotion ? 3.2 : 0;
      chunksReady = true;
      applyAnimation();
      renderer.render(scene, camera);
    })
    .catch(() => {
      disposed = true;
    });

  function onPointerMove(e) {
    targetMX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  function resizeThree() {
    const box = layoutCache.get(archSec);
    const w = box ? box.width : (canvas.clientWidth || archSec.clientWidth);
    const h = Math.max(1, box ? box.height : (canvas.clientHeight || archSec.clientHeight));
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    positionSculpture(w);
  }

  function tick(now) {
    if (!isVisible || document.hidden) {
      rafId = null;
      return;
    }
    rafId = window.requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (chunksReady) dropTimer += dt;

    curMX += (targetMX - curMX) * 0.06;
    curMY += (targetMY - curMY) * 0.06;

    const box = layoutCache.get(archSec);
    const secTop = (box ? box.top : archSec.offsetTop) - window.scrollY;
    const secHeight = Math.max(1, box ? box.height : archSec.offsetHeight);
    const rawExit = secTop < 0 ? Math.max(0, Math.min(1, (-secTop) / (secHeight * 0.8))) : 0;
    smoothExit += (rawExit - smoothExit) * 0.14;

    applyAnimation();
    renderer.render(scene, camera);
  }

  function startThree() {
    if (!isVisible || document.hidden || rafId) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  const archObs = new IntersectionObserver((entries) => {
    const entering = entries[0].isIntersecting;
    if (entering && !isVisible) {
      isVisible = true;
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      const box = layoutCache.get(archSec);
      const secTop = (box ? box.top : archSec.offsetTop) - window.scrollY;
      if (secTop > 0 && chunksReady) dropTimer = prefersReducedMotion ? 3.2 : 0;
      startThree();
    } else if (!entering && isVisible) {
      isVisible = false;
      window.removeEventListener('pointermove', onPointerMove);
    }
  }, { threshold: 0.05 });

  archObs.observe(archSec);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isVisible) startThree();
  });

  return resizeThree;
}

// ---- 8. Page 3: Cached-Gradient Wind Ribbons + Synthesized Coastal Wind Sound ----
let windAudioCtx = null;
let windMasterGain = null;
let windNoteTimer = null;

function initWindExperience() {
  const canvas = document.getElementById('wind-canvas');
  const windSec = document.getElementById('sec-2');
  const audioBtn = document.getElementById('wind-audio-btn');
  if (!canvas || !windSec) return null;

  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;

  function resizeWind() {
    const box = layoutCache.get(windSec);
    const nextW = box ? box.width : windSec.clientWidth;
    const nextH = box ? box.height : windSec.clientHeight;
    if (!nextW || !nextH) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = nextW;
    H = nextH;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeWind();

  // Cached normalized gradients for 3 ribbon lengths (zero per-frame gradient allocations)
  const RIBBON_LENGTHS = [200, 300, 400];
  const cachedRibbonGrads = RIBBON_LENGTHS.map((len) => {
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, 'rgba(255, 224, 178, 0)');
    g.addColorStop(0.5, 'rgba(255, 226, 184, 1)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    return g;
  });

  const ribbons = Array.from({ length: 14 }, (_, i) => {
    const tier = i % RIBBON_LENGTHS.length;
    return {
      x: Math.random() * 1400 - 300,
      y: (0.12 + (i / 14) * 0.76) * 800,
      len: RIBBON_LENGTHS[tier],
      grad: cachedRibbonGrads[tier],
      speed: 1.6 + Math.random() * 2.4,
      amp: 14 + Math.random() * 24,
      freq: 0.006 + Math.random() * 0.006,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.12 + Math.random() * 0.24,
      width: 1 + Math.random() * 1.4,
    };
  });

  const MOTE_ALPHAS = [0.24, 0.42, 0.6];
  const MOTE_STYLES = MOTE_ALPHAS.map((a) => `rgba(253, 224, 171, ${a})`);
  const motes = Array.from({ length: 34 }, (_, i) => ({
    x: Math.random() * 1400,
    y: Math.random() * 900,
    vx: 1.2 + Math.random() * 2.6,
    vy: (Math.random() - 0.5) * 0.4,
    r: 1 + Math.random() * 2,
    bucket: i % MOTE_ALPHAS.length,
  }));

  let windRaf = null;
  let tWind = 0;

  function drawWind() {
    if (!isWindSecVisible || prefersReducedMotion || document.hidden) {
      windRaf = null;
      return;
    }
    windRaf = window.requestAnimationFrame(drawWind);
    if (W === 0 || H === 0) return;

    tWind += 0.016;
    ctx.clearRect(0, 0, W, H);

    const boost = (windAudioOn ? 1.45 : 1.0) * liveWindMultiplier;
    const audioBoostAlpha = windAudioOn ? 1.35 : 1;

    const steps = 14;
    for (let i = 0; i < ribbons.length; i++) {
      const r = ribbons[i];
      r.x += r.speed * boost;
      if (r.x - r.len > W + 80) {
        r.x = -r.len - Math.random() * 160;
        r.y = (0.1 + Math.random() * 0.8) * H;
      }

      ctx.save();
      ctx.globalAlpha = Math.min(1, r.alpha * audioBoostAlpha);
      ctx.strokeStyle = r.grad;
      ctx.translate(r.x - r.len, 0);
      ctx.beginPath();
      for (let sIdx = 0; sIdx <= steps; sIdx++) {
        const localX = (r.len * sIdx) / steps;
        const worldX = r.x - r.len + localX;
        const py = r.y + Math.sin(worldX * r.freq + tWind * 2.2 + r.phase) * r.amp;
        if (sIdx === 0) ctx.moveTo(localX, py);
        else ctx.lineTo(localX, py);
      }
      ctx.lineWidth = r.width;
      ctx.stroke();
      ctx.restore();
    }

    // Batch motes into 3 fill() calls by alpha bucket
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx * boost;
      m.y += m.vy + Math.sin(tWind * 1.8 + i) * 0.25;
      if (m.x > W + 20) {
        m.x = -15;
        m.y = Math.random() * H;
      }
    }
    for (let b = 0; b < MOTE_STYLES.length; b++) {
      ctx.fillStyle = MOTE_STYLES[b];
      ctx.beginPath();
      for (let i = b; i < motes.length; i += MOTE_STYLES.length) {
        const m = motes[i];
        ctx.moveTo(m.x + m.r, m.y);
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  function startWindAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!windAudioCtx) {
      windAudioCtx = new AudioCtx();
      windMasterGain = windAudioCtx.createGain();
      windMasterGain.gain.setValueAtTime(0.0001, windAudioCtx.currentTime);
      windMasterGain.connect(windAudioCtx.destination);

      const bufLen = windAudioCtx.sampleRate * 3;
      const noiseBuf = windAudioCtx.createBuffer(1, bufLen, windAudioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.08) * 0.6;
      }

      const noiseSrc = windAudioCtx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const windFilter = windAudioCtx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(380, windAudioCtx.currentTime);
      windFilter.Q.setValueAtTime(3.2, windAudioCtx.currentTime);

      const lfo = windAudioCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, windAudioCtx.currentTime);
      const lfoGain = windAudioCtx.createGain();
      lfoGain.gain.setValueAtTime(220, windAudioCtx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);
      lfo.start();

      const breezeGain = windAudioCtx.createGain();
      breezeGain.gain.setValueAtTime(0.55, windAudioCtx.currentTime);

      noiseSrc.connect(windFilter);
      windFilter.connect(breezeGain);
      breezeGain.connect(windMasterGain);
      noiseSrc.start();
    }

    if (windAudioCtx.state === 'suspended') {
      windAudioCtx.resume();
    }

    const notes = [293.66, 329.63, 440.0, 493.88, 587.33, 659.25];
    function playWhistleNote() {
      if (!windAudioOn || !windAudioCtx || !isWindSecVisible || document.hidden) return;
      const now = windAudioCtx.currentTime;
      const freq = notes[Math.floor(Math.random() * notes.length)];
      const dur = 2.6 + Math.random() * 2.2;

      const osc = windAudioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * (0.992 + Math.random() * 0.016), now + dur);

      const env = windAudioCtx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.065, now + dur * 0.42);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(env);
      env.connect(windMasterGain);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    windMasterGain.gain.cancelScheduledValues(windAudioCtx.currentTime);
    windMasterGain.gain.setTargetAtTime(0.42, windAudioCtx.currentTime, 0.45);
    playWhistleNote();
    if (windNoteTimer) clearInterval(windNoteTimer);
    windNoteTimer = setInterval(playWhistleNote, 2400);
  }

  function stopWindAudio(keepToggle) {
    if (windNoteTimer) {
      clearInterval(windNoteTimer);
      windNoteTimer = null;
    }
    if (windAudioCtx && windMasterGain) {
      windMasterGain.gain.cancelScheduledValues(windAudioCtx.currentTime);
      windMasterGain.gain.setTargetAtTime(0.0001, windAudioCtx.currentTime, 0.3);
    }
    if (!keepToggle) {
      windAudioOn = false;
      updateWindButtonLabel();
    }
  }

  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      windAudioOn = !windAudioOn;
      updateWindButtonLabel();
      if (windAudioOn) startWindAudio();
      else stopWindAudio(false);
    });
  }

  const windObs = new IntersectionObserver((entries) => {
    isWindSecVisible = entries[0].isIntersecting;
    if (isWindSecVisible) {
      if (!windRaf && !document.hidden) drawWind();
      if (windAudioOn) startWindAudio();
    } else if (windAudioOn) {
      stopWindAudio(true);
    }
  }, { threshold: 0.1 });

  windObs.observe(windSec);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isWindSecVisible && !windRaf) {
      drawWind();
    }
  });

  return resizeWind;
}

// ---- 10. Legal Notice Modal Controls ----
const legalModal = document.getElementById('legal-modal');
const legalOpenBtn = document.getElementById('legal-open-btn');
const legalCloseBtn = document.getElementById('legal-close-btn');
function openLegal() { if (legalModal) legalModal.classList.add('open'); }
function closeLegal() { if (legalModal) legalModal.classList.remove('open'); }
if (legalOpenBtn) legalOpenBtn.addEventListener('click', openLegal);
if (legalCloseBtn) legalCloseBtn.addEventListener('click', closeLegal);
if (legalModal) {
  legalModal.addEventListener('click', (e) => {
    if (e.target === legalModal) closeLegal();
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && legalModal && legalModal.classList.contains('open')) closeLegal();
});

// ---- 11. Boot & Lazy Observers (DOMContentLoaded / module execution) ----
let resizeThreeFn = null;
let resizeWindFn = null;

function setupLazyObservers() {
  const sec1 = document.getElementById('sec-1');
  if (sec1 && !prefersReducedMotion) {
    let loaded = false;
    let preObs = null;
    const loadThree = () => {
      if (loaded) return;
      loaded = true;
      if (preObs) preObs.disconnect();
      import('three').then((THREE) => {
        resizeThreeFn = initArch3DObject(THREE) || null;
      }).catch(() => {});
    };
    const attachArchObserver = () => {
      if (loaded || preObs) return;
      preObs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !loaded) {
          loadThree();
        }
      }, { rootMargin: '120px 0px', threshold: 0.01 });
      preObs.observe(sec1);
    };

    const hasSecHash = ['#sec-1', '#sec-2', '#sec-3'].includes(window.location.hash);
    if (window.scrollY > 30 || hasSecHash) {
      attachArchObserver();
    } else {
      const onScrollStart = () => {
        if (window.scrollY > 30 || ['#sec-1', '#sec-2', '#sec-3'].includes(window.location.hash)) {
          window.removeEventListener('scroll', onScrollStart);
          attachArchObserver();
        }
      };
      window.addEventListener('scroll', onScrollStart, { passive: true });
    }
  }

  const sec2 = document.getElementById('sec-2');
  if (sec2) {
    const weatherObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        weatherObs.disconnect();
        fetchTowerWeather();
      }
    }, { rootMargin: '600px 0px' });
    weatherObs.observe(sec2);
  }

  const sec3 = document.getElementById('sec-3');
  if (sec3 && !prefersReducedMotion) {
    let isSec3Visible = false;
    const syncNightLedState = () => {
      sec3.classList.toggle('is-led-active', isSec3Visible && !document.hidden);
    };
    const ledObs = new IntersectionObserver((entries) => {
      isSec3Visible = entries[0].isIntersecting;
      syncNightLedState();
    }, { threshold: 0.05 });
    ledObs.observe(sec3);
    document.addEventListener('visibilitychange', syncNightLedState);
  }
}

let resizeRaf = 0;
function scheduleResize() {
  if (resizeRaf) return;
  resizeRaf = window.requestAnimationFrame(() => {
    resizeRaf = 0;
    refreshLayoutCache();
    if (resizeThreeFn) resizeThreeFn();
    if (resizeWindFn) resizeWindFn();
    stepParallax();
  });
}

if ('ResizeObserver' in window) {
  const ro = new ResizeObserver(scheduleResize);
  ro.observe(document.body);
}
window.addEventListener('resize', scheduleResize, { passive: true });
window.addEventListener('scroll', onScroll, { passive: true });

function boot() {
  refreshLayoutCache();
  setupLazyObservers();
  resizeWindFn = initWindExperience();
  stepParallax();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
