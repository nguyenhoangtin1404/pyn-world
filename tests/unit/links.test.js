import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { LANGS, STRINGS } from '../../src/app/i18n.js';
import seo from '../../tools/seo/plugin.js';

const BANNED_DOMAINS = ['vhttdl.daklak.gov.vn'];

const decodeHtmlUrl = (u) => u.replaceAll('&amp;', '&');
const extractHrefUrls = (html) => [...html.matchAll(/href="(https:\/\/[^"]+)"/g)].map((m) => decodeHtmlUrl(m[1]));
const extractTextUrls = (text) => [...text.matchAll(/https:\/\/[^\s)>\]"']+/g)].map((m) => m[0].replace(/[.,;]+$/, ''));

function buildLlmsTxt() {
  const out = {};
  seo().generateBundle.handler.call(
    { emitFile: (f) => (out[f.fileName] = f.source) },
    {},
    { 'index.html': { source: '<html lang="vi"><head><!-- seo:start --><title>x</title><!-- seo:end --></head></html>' } },
  );
  return out['llms.txt'];
}

function section(md, heading) {
  const start = md.indexOf(heading);
  expect(start, `Missing section "${heading}"`).toBeGreaterThanOrEqual(0);
  const rest = md.slice(start + heading.length);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
}

async function checkLiveUrl(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(12_000) });
      if ([403, 405, 501].includes(res.status)) {
        await res.body?.cancel();
        res = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(12_000) });
      }
      await res.body?.cancel();
      if (res.ok) return { url, ok: true, status: res.status };
      if (attempt === 0 && res.status >= 500) continue;
      return { url, ok: false, reason: `HTTP ${res.status} ${res.statusText}` };
    } catch (err) {
      if (attempt === 0) continue;
      return { url, ok: false, reason: err instanceof Error ? err.message : String(err) };
    }
  }
  return { url, ok: false, reason: 'unexpected exit' };
}

describe('official and reference links', () => {
  const html = readFileSync('index.html', 'utf8');
  const licenseData = readFileSync('LICENSE-DATA.md', 'utf8');
  const llms = buildLlmsTxt();

  const aboutDialog = html.match(/<dialog id="about"[\s\S]*?<\/dialog>/)?.[0] ?? '';
  const aboutSourcesHtml = aboutDialog.match(/<p class="about-sources"[\s\S]*?<\/p>/)?.[0] ?? '';
  const llmsLegal = section(llms, '## Lưu ý pháp lý & Nguồn tham khảo');
  const llmsEnglish = section(llms, '## In English');
  const licenseThirdParties = section(licenseData, '## Third parties');

  it('parses every https URL cleanly, bans removed domains, and keeps official sources identical across files and locales', () => {
    const allUrls = [
      ...extractHrefUrls(aboutDialog),
      ...LANGS.flatMap((l) => extractHrefUrls(STRINGS[l]['about.sources'])),
      ...extractTextUrls(llms),
      ...extractTextUrls(licenseData),
    ];
    expect(allUrls.length).toBeGreaterThan(10);

    for (const raw of allUrls) {
      const parsed = new URL(raw);
      expect(parsed.protocol, raw).toBe('https:');
      for (const bad of BANNED_DOMAINS) expect(parsed.hostname, raw).not.toContain(bad);
    }

    const expected = extractHrefUrls(aboutSourcesHtml);
    expect(expected).toHaveLength(6);

    for (const l of LANGS) {
      expect(extractHrefUrls(STRINGS[l]['about.sources']), `locale ${l}`).toEqual(expected);
    }
    expect(extractTextUrls(llmsLegal)).toEqual(expected);
    expect(extractTextUrls(llmsEnglish).filter((u) => !u.startsWith('https://thapnghinhphong.vn/'))).toEqual(expected);
    expect(extractTextUrls(licenseThirdParties)).toEqual(expected);
  });

  it.skipIf(process.env.SKIP_LIVE_LINKS === '1')(
    'returns HTTP 2xx/3xx for all deduplicated official/reference URLs',
    async () => {
      const urls = [...new Set([
        ...extractHrefUrls(aboutSourcesHtml),
        ...extractTextUrls(llmsLegal),
        ...extractTextUrls(licenseThirdParties),
      ])];
      expect(urls).toHaveLength(6);

      const results = await Promise.all(urls.map(checkLiveUrl));
      const dead = results.filter((r) => !r.ok);
      expect(
        dead.map((d) => `${d.url} -> ${d.reason}`),
        `Dead official/reference links:\n${dead.map((d) => `- ${d.url}: ${d.reason}`).join('\n')}`,
      ).toEqual([]);
    },
    25_000,
  );
});
