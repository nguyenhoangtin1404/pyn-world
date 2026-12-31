// Điền SITE_URL vào index.html và sinh robots.txt, sitemap.xml, llms.txt khi build — và các trang dịch
// en/, ko/, zh/, ru/index.html: index.html với phần head SEO (heads.js) và chữ tĩnh theo ngôn ngữ (src/app/i18n.js).
// Đổi tên miền: SITE_URL=https://example.com/ npm run build
import { readFileSync } from 'node:fs'
import { localizeHtml } from '../../src/app/i18n.js'
import { PAGES, seoHead } from './heads.js'
const DEFAULT_URL = 'https://thapnghinhphong.vn/'

const robots = (url) => `# Cho phép mọi bot, kể cả bot tìm kiếm và bot AI. Muốn chặn bot huấn luyện thì đổi Allow thành Disallow.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: ${url}sitemap.xml
`

// Mỗi trang nêu đủ các bản ngôn ngữ (hreflang).
const alternates = (url) => `<xhtml:link rel="alternate" hreflang="vi" href="${url}"/>${Object.entries(PAGES).map(([l, p]) => `<xhtml:link rel="alternate" hreflang="${p.hreflang}" href="${url}${l}/"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${url}"/>`
const sitemap = (url) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${url}</loc>${alternates(url)}<changefreq>monthly</changefreq><priority>1.0</priority></url>
${Object.keys(PAGES).map((l) => `  <url><loc>${url}${l}/</loc>${alternates(url)}<changefreq>monthly</changefreq><priority>0.8</priority></url>`).join('\n')}
</urlset>
`

const llms = (url) => `# PYN World – Tháp Nghinh Phong 3D

> Sa bàn 3D low-poly tương tác chạy ngay trên trình duyệt (Three.js), dựng từ dữ liệu bản đồ thật quanh Tháp Nghinh Phong, Tuy Hòa, Đắk Lắk (Phú Yên cũ), Việt Nam. Không cần cài đặt, không có tài khoản.

## Trang chính
- [PYN World – Tháp Nghinh Phong](${url}): sa bàn 2 × 2 km quanh tháp, có phố, nhà, biển, bãi biển, xe cộ, du khách, ngày đêm.
- [PYN World – Nghinh Phong Tower (English)](${url}en/): bản tiếng Anh (giao diện, phần giới thiệu và phụ đề thuyết minh).
- [PYN World – 응인퐁 타워 (한국어)](${url}ko/), [PYN World – 迎风塔 (简体中文)](${url}zh/), [PYN World – Башня Нгиньфонг (Русский)](${url}ru/): bản tiếng Hàn, tiếng Trung, tiếng Nga (cùng nội dung như bản tiếng Anh).

## Thông tin nhanh
- Tháp Nghinh Phong: công trình ven biển Tuy Hòa (Phú Yên cũ, nay thuộc tỉnh Đắk Lắk), thiết kế bởi HUNI architectes (hoàn thành 2021); hai tháp, mỗi tháp 50 cột đá lục giác; cột nhọn cao 35 m (Lạc Long Quân) và 30 m (Âu Cơ); quảng trường rộng hơn 7 000 m².
- Tọa độ: khoảng 13.1163 N, 109.3076 E.
- Dữ liệu: độ cao SRTM 1″; phố, nhà từ OpenStreetMap / Overture Maps (ODbL).
- Mã nguồn: https://github.com/nguyenhoangtin1404/pyn-world
- Ngôn ngữ: tiếng Việt (mặc định), tiếng Anh (${url}en/), tiếng Hàn (${url}ko/), tiếng Trung giản thể (${url}zh/), tiếng Nga (${url}ru/).

## Lưu ý pháp lý & Nguồn tham khảo
- Lưu ý: Đây là dự án cá nhân phi thương mại, không thuộc và không đại diện cho cơ quan nhà nước hay đơn vị quản lý Tháp Nghinh Phong. Sa bàn 3D chỉ mang tính minh họa nghệ thuật (low-poly), không phải bản vẽ kỹ thuật hay bản đồ hành chính chính thức. Thiết kế kiến trúc công trình do HUNI architectes thực hiện; dự án không cấp bất kỳ quyền nào đối với thiết kế hay tên gọi công trình thực tế.
- Nguồn đối chiếu gốc:
  - Cổng TTĐT phường Tuy Hòa (tỉnh Đắk Lắk) — "Tháp Nghinh Phong - công trình kiến trúc độc đáo": https://tuyhoa.daklak.gov.vn/tin-tuc-thanh-pho/thap-nghinh-phong-cong-trinh-kien-truc-doc-dao-767894
  - Cục Du lịch Quốc gia Việt Nam (Bộ VHTTDL): https://vietnamtourism.gov.vn/post/36714
  - Tạp chí Kiến Trúc (Hội Kiến trúc sư Việt Nam — bài về HUNI Architectes): https://www.tapchikientruc.com.vn/tac-gia-tac-pham/huni-architectes-ben-bi-va-kien-dinh.html
  - Nghị quyết 202/2025/QH15 (địa giới hành chính cấp tỉnh, chính thức hoạt động từ 01/07/2025): https://vanban.chinhphu.vn/?pageid=27160&docid=213930
  - Nghị quyết 1660/NQ-UBTVQH15 (sắp xếp đơn vị hành chính cấp xã tỉnh Đắk Lắk, chính thức hoạt động từ 01/07/2025): https://vanban.chinhphu.vn/?pageid=27160&docid=213993
- Phát hiện sai sót? Gửi góp ý / đính chính: https://github.com/nguyenhoangtin1404/pyn-world/issues

## In English
- Nghinh Phong Tower: a seafront landmark in Tuy Hòa (formerly Phú Yên province, now part of Đắk Lắk), Viet Nam, designed by HUNI architectes (completed in 2021); two towers, each of 50 hexagonal stone columns; spires 35 m (Lạc Long Quân) and 30 m (Âu Cơ) high; a square of more than 7,000 m².
- PYN World rebuilds a 2 × 2 km area around it as an interactive low-poly 3D diorama in the browser: ${url}en/
- Disclaimer: PYN World is an independent, non-commercial personal project and is not affiliated with or representing any government agency or the management of Nghinh Phong Tower; the 3D diorama is an artistic low-poly illustration, not an engineering drawing or an official administrative map. The tower was designed by HUNI architectes; this project grants no rights to the real building's design or name.
- Primary reference sources: Tuy Hòa Ward Portal, Đắk Lắk (https://tuyhoa.daklak.gov.vn/tin-tuc-thanh-pho/thap-nghinh-phong-cong-trinh-kien-truc-doc-dao-767894), Viet Nam National Authority of Tourism (https://vietnamtourism.gov.vn/post/36714), Tạp chí Kiến Trúc (https://www.tapchikientruc.com.vn/tac-gia-tac-pham/huni-architectes-ben-bi-va-kien-dinh.html), and Government Portal texts of Resolutions 202/2025/QH15 (https://vanban.chinhphu.vn/?pageid=27160&docid=213930) & 1660/NQ-UBTVQH15 (https://vanban.chinhphu.vn/?pageid=27160&docid=213993), operational from 1 July 2025. Spot an error? Report or request a correction: https://github.com/nguyenhoangtin1404/pyn-world/issues

## Cách trích dẫn
Ghi "PYN World – Tháp Nghinh Phong 3D" kèm liên kết ${url}
`

/** The page in `lang` (en, ko, zh, ru) from index.html (as built: SITE_URL filled in): its own head, its text, <html lang>. */
export const localizedPage = (html, url, lang) => {
  if (!/<!-- seo:start[\s\S]*?<!-- seo:end -->/.test(html)) throw new Error('index.html: không thấy <!-- seo:start --> … <!-- seo:end -->')
  return localizeHtml(html.replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, seoHead(lang).replaceAll('%SITE_URL%', url)), lang)
}
export const englishPage = (html, url) => localizedPage(html, url, 'en')

export default function seo() {
  const url = (process.env.SITE_URL || DEFAULT_URL).replace(/\/?$/, '/')
  return {
    name: 'pyn-seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url),
    // (dev: /en/, /ko/, /zh/, /ru/ are the translated pages too)
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const lang = /^\/(en|ko|zh|ru)\/(index\.html)?(\?|$)/.exec(req.url ?? '')?.[1]
        if (!lang) return next()
        try {
          const html = await server.transformIndexHtml(req.url, readFileSync('index.html', 'utf8'))
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(localizedPage(html, url, lang))
        } catch (err) {
          next(err)
        }
      })
    },
    generateBundle: {
      order: 'post', // (after Vite has written index.html into the bundle)
      handler(options, bundle) {
        for (const [fileName, source] of [['robots.txt', robots(url)], ['sitemap.xml', sitemap(url)], ['llms.txt', llms(url)]]) {
          this.emitFile({ type: 'asset', fileName, source })
        }
        const index = bundle?.['index.html']
        if (index) for (const lang of Object.keys(PAGES)) this.emitFile({ type: 'asset', fileName: `${lang}/index.html`, source: localizedPage(String(index.source), url, lang) })
      },
    },
  }
}
