import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import seo, { DEFAULT_URL, englishPage, localizedPage, rootSeoFiles } from '../../tools/seo/plugin.js'
import { rewriteManifestForSubpath } from '../../vite.config.js'

const OFFICIAL_SOURCE_URLS = [
  'https://tuyhoa.daklak.gov.vn/tin-tuc-thanh-pho/thap-nghinh-phong-cong-trinh-kien-truc-doc-dao-767894',
  'https://vietnamtourism.gov.vn/post/36714',
  'https://www.tapchikientruc.com.vn/tac-gia-tac-pham/huni-architectes-ben-bi-va-kien-dinh.html',
  'https://vanban.chinhphu.vn/?pageid=27160&docid=213930',
  'https://vanban.chinhphu.vn/?pageid=27160&docid=213993',
  'https://github.com/nguyenhoangtin1404/pyn-world/issues',
]
const OFFICIAL_SOURCE_HREFS = OFFICIAL_SOURCE_URLS.map((u) => u.replaceAll('&', '&amp;'))
const RESOLUTIONS = ['202/2025/QH15', '1660/NQ-UBTVQH15']
const VI_ABOUT_LEAK = /Mã nguồn|Bản đồ ©|Lưu ý:|Nguồn đối chiếu|Cục Du lịch|Cổng TTĐT|Nghị quyết|Gửi góp ý/

// What the 3D app plugin writes at build: localized en/, ko/, zh/, ru/index.html.
const build = (index = '<html lang="vi"><head><!-- seo:start --><title>x</title><!-- seo:end --></head></html>') => {
  const out = {}
  seo().generateBundle.handler.call({ emitFile: (f) => (out[f.fileName] = f.source) }, {}, { 'index.html': { source: index } })
  return out
}

describe('seo', () => {
  const html = readFileSync('index.html', 'utf8')

  it('index.html có đủ thẻ meta và JSON-LD hợp lệ', () => {
    for (const s of ['name="description"', 'rel="canonical"', 'property="og:image"', 'twitter:card'])
      expect(html).toContain(s)
    const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
    expect(ld).toBeTruthy()
    const data = JSON.parse(ld[1].replaceAll('%SITE_URL%', 'https://x.test/3d/'))
    expect(data['@graph'].map((n) => n['@type'])).toContain('TouristAttraction')
    expect(data['@graph'].map((n) => n['@type'])).toContain('FAQPage')
    const tower = data['@graph'].find((n) => n['@type'] === 'TouristAttraction')
    expect(tower.image).toBe('https://x.test/3d/og.png')
    expect(tower.url).toBe('https://x.test/3d/')
  })

  it('phần giới thiệu là hộp thoại người xem mở được, có ghi nguồn dữ liệu', () => {
    const about = html.match(/<dialog id="about"[\s\S]*?<\/dialog>/)
    expect(about).toBeTruthy()
    for (const s of ['Tháp Nghinh Phong', 'HUNI architectes', 'OpenStreetMap', 'ODbL', 'Overture Maps', 'SRTM', 'AGPL-3.0', 'phi thương mại', ...RESOLUTIONS])
      expect(about[0]).toContain(s)
    for (const u of OFFICIAL_SOURCE_HREFS) expect(about[0]).toContain(`href="${u}"`)
    expect(about[0]).not.toContain('vhttdl.daklak.gov.vn')
    expect(html).not.toMatch(/fonts\.googleapis\.com/) // (the font is served from the site)
  })

  it('manifest.webmanifest hợp lệ và rewriteManifestForSubpath chuyển sang /3d/', () => {
    expect(html).toContain('rel="manifest"')
    const raw = readFileSync('public/manifest.webmanifest', 'utf8')
    const m = JSON.parse(raw)
    expect(m).toMatchObject({ lang: 'vi', display: 'standalone' })
    expect(m.icons.some((i) => i.sizes === '512x512')).toBe(true)
    for (const i of m.icons) expect(() => readFileSync(`public${i.src}`)).not.toThrow()

    const rewritten = JSON.parse(rewriteManifestForSubpath(raw, '/3d/'))
    expect(rewritten.start_url).toBe('/3d/')
    expect(rewritten.scope).toBe('/3d/')
    for (const i of rewritten.icons) expect(i.src.startsWith('/3d/')).toBe(true)
    for (const s of rewritten.screenshots) expect(s.src.startsWith('/3d/')).toBe(true)
  })

  it('tháp ở Tuy Hòa, không phải Quy Nhơn, và không còn link vhttdl.daklak.gov.vn', () => {
    const rootOut = rootSeoFiles(DEFAULT_URL)
    for (const text of [html, ...Object.values(build(html)), ...Object.values(rootOut)]) {
      expect(text).not.toMatch(/Quy Nhơn|Bình Định/)
      expect(text).not.toContain('vhttdl.daklak.gov.vn')
    }
    expect(html).toContain('Tuy Hòa')
  })

  it('plugin thay SITE_URL sang /3d/ và sinh các trang dịch; rootSeoFiles sinh robots/sitemap/llms', () => {
    const p = seo()
    const replaced = p.transformIndexHtml('<a href="%SITE_URL%">')
    expect(replaced).not.toContain('%SITE_URL%')
    expect(replaced).toContain('/3d/')
    expect(Object.keys(build()).sort()).toEqual(['en/index.html', 'ko/index.html', 'ru/index.html', 'zh/index.html'])
    expect(Object.keys(rootSeoFiles('https://x.test/')).sort()).toEqual(['llms.txt', 'robots.txt', 'sitemap.xml'])
  })

  it('trang tiếng Anh: head riêng (canonical /3d/en/, hreflang, JSON-LD cùng số liệu), chữ tiếng Anh', () => {
    const url = 'https://x.test/3d/'
    const vi = html.replaceAll('%SITE_URL%', url)
    const en = englishPage(vi, url)
    expect(en).toContain('<html lang="en"')
    expect(en).toContain(`<link rel="canonical" href="${url}en/" />`)
    for (const page of [vi, en]) {
      for (const [lang, href] of [['vi', url], ['en', `${url}en/`], ['ko', `${url}ko/`], ['zh-Hans', `${url}zh/`], ['ru', `${url}ru/`], ['x-default', url]])
        expect(page).toContain(`<link rel="alternate" hreflang="${lang}" href="${href}" />`)
    }
    expect(en).not.toContain('Tháp Nghinh Phong Tuy Hòa 3D – Sa bàn') // (the Vietnamese title is gone)
    const ld = JSON.parse(en.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
    const tower = ld['@graph'].find((n) => n['@type'] === 'TouristAttraction')
    const viTower = JSON.parse(vi.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find((n) => n['@type'] === 'TouristAttraction')
    expect(tower['@id']).toBe(viTower['@id'])
    expect(tower.geo).toEqual(viTower.geo)
    for (const fact of ['HUNI architectes', '2021', '50 hexagonal stone columns', '35 m', '30 m', '7,000 m²']) expect(tower.description).toContain(fact)
    expect(ld['@graph'].map((n) => n['@type'])).toContain('FAQPage')
    // The About copy, for bots, in English.
    const about = en.match(/<dialog id="about"[\s\S]*?<\/dialog>/)[0]
    for (const s of ['Nghinh Phong Tower', 'HUNI architectes', 'OpenStreetMap', 'ODbL', 'Overture Maps', 'SRTM', 'AGPL-3.0', 'more than 7,000 m²', 'non-commercial', ...RESOLUTIONS]) expect(about).toContain(s)
    for (const u of OFFICIAL_SOURCE_HREFS) expect(about).toContain(`href="${u}"`)
    expect(about).not.toMatch(VI_ABOUT_LEAK)
  })

  it('trang tiếng Hàn, Trung, Nga: head riêng, cùng số liệu và cùng địa điểm trong JSON-LD, chữ đúng ngôn ngữ', () => {
    const url = 'https://x.test/3d/'
    const vi = html.replaceAll('%SITE_URL%', url)
    const viTower = JSON.parse(vi.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find((n) => n['@type'] === 'TouristAttraction')
    const want = {
      ko: { lang: 'ko', title: /응인퐁 타워/, facts: ['HUNI architectes', '2021', '50', '35 m', '30 m', '7,000 m²'] },
      zh: { lang: 'zh', title: /迎风塔/, facts: ['HUNI architectes', '2021', '50', '35 米', '30 米', '7,000 平方米'] },
      ru: { lang: 'ru', title: /Нгиньфонг/, facts: ['HUNI architectes', '2021', '50', '35 м', '30 м', '7 000 м²'] },
    }
    for (const [l, w] of Object.entries(want)) {
      const page = localizedPage(vi, url, l)
      expect(page).toContain(`<html lang="${w.lang}"`)
      expect(page).toContain(`<link rel="canonical" href="${url}${l}/" />`)
      expect(page).not.toContain('%SITE_URL%')
      expect(page.match(/<title>([^<]*)<\/title>/)[1]).toMatch(w.title)
      const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
      const tower = ld['@graph'].find((n) => n['@type'] === 'TouristAttraction')
      expect(tower['@id']).toBe(viTower['@id'])
      expect(tower.geo).toEqual(viTower.geo)
      for (const fact of w.facts) expect(tower.description, `${l} ${fact}`).toContain(fact)
      expect(ld['@graph'].find((n) => n['@type'] === 'FAQPage').mainEntity).toHaveLength(3)
      const about = page.match(/<dialog id="about"[\s\S]*?<\/dialog>/)[0]
      for (const s of ['HUNI architectes', 'OpenStreetMap', 'ODbL', 'Overture Maps', 'SRTM', 'AGPL-3.0', ...RESOLUTIONS]) expect(about).toContain(s)
      for (const u of OFFICIAL_SOURCE_HREFS) expect(about).toContain(`href="${u}"`)
      expect(about).not.toMatch(VI_ABOUT_LEAK)
    }
  })

  it('root sitemap và llms.txt có trang chủ, /3d/, và bản tiếng Anh, Hàn, Trung, Nga', () => {
    const out = rootSeoFiles('https://x.test/')
    expect(out['robots.txt']).toContain('Sitemap: https://x.test/sitemap.xml')
    expect(out['sitemap.xml']).toContain('<loc>https://x.test/</loc>')
    expect(out['sitemap.xml']).toContain('<loc>https://x.test/3d/</loc>')
    expect(out['sitemap.xml']).toMatch(/<loc>https:\/\/[^<]+\/3d\/en\/<\/loc>/)
    expect(out['sitemap.xml']).toContain('hreflang="en"')
    for (const l of ['ko', 'zh', 'ru']) expect(out['sitemap.xml']).toMatch(new RegExp(`<loc>https://[^<]+/3d/${l}/</loc>`))
    expect(out['sitemap.xml']).toContain('hreflang="zh-Hans"')
    for (const l of ['ko', 'zh', 'ru']) expect(out['llms.txt']).toContain(`/3d/${l}/)`)
    expect(out['llms.txt']).toMatch(/\/3d\/en\/\)/)
    expect(out['llms.txt']).toContain('## In English')
    expect(out['llms.txt']).toContain('more than 7,000 m²')
    for (const s of ['phi thương mại', 'non-commercial', ...RESOLUTIONS, ...OFFICIAL_SOURCE_URLS])
      expect(out['llms.txt']).toContain(s)
  })
})
