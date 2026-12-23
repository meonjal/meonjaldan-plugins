// 사용법: node render.mjs <레포 경로> <콘텐츠 이름>
// <레포>/.feed-maker/content/<이름>.json → <레포>/.feed-maker/out/<이름>/
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const home = process.env.FEED_MAKER_HOME || path.join(os.homedir(), '.cache/feed-maker')
let chromium, parse
try {
  const load = createRequire(path.join(home, 'package.json'))
  ;({ chromium } = load('playwright'))
  ;({ parse } = load('yaml'))
} catch {
  fail(`준비가 필요해요. 먼저 실행하세요: sh "${path.join(import.meta.dirname, 'setup.sh')}"`)
}

function fail(message) {
  console.error(`✗ ${message}`)
  process.exit(1)
}

const W = 1080, H = 1350
const [repo, contentId] = process.argv.slice(2)
if (!repo || !contentId) fail('사용법: node render.mjs <레포 경로> <콘텐츠 이름>')
const dir = path.resolve(repo, '.feed-maker')
for (const f of ['config.yaml', `content/${contentId}.json`])
  if (!fs.existsSync(path.join(dir, f))) fail(`파일이 없어요: ${path.join(dir, f)}`)
const data = JSON.parse(fs.readFileSync(path.join(dir, 'content', `${contentId}.json`), 'utf8'))

// 디자인 값은 모두 레포의 .feed-maker/config.yaml에서 온다.
const brand = parse(fs.readFileSync(path.join(dir, 'config.yaml'), 'utf8')) ?? {}
const need = ['name', 'colors.background', 'colors.text', 'colors.subtext', 'colors.accent', 'colors.surface',
  'colors.shadow', 'colors.photo', 'fonts.title', 'fonts.body', 'logo', 'images', 'screens', 'line', 'calloutRadius']
const missing = need.filter((k) => {
  const v = k.split('.').reduce((o, x) => o?.[x], brand)
  return v == null || [v].flat().includes('TODO')
})
if (missing.length) fail(`${path.join(dir, 'config.yaml')}에 값이 필요해요: ${missing.join(', ')}`)
const { colors: C, fonts: F } = brand
const url = (...p) => {
  const f = path.join(dir, ...p)
  if (!fs.existsSync(f)) fail(`에셋이 없어요: ${f}`)
  return pathToFileURL(f).href
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const ch = (n) => url(brand.images, n)
// 담요나 꼬리 때문에 치우쳐 보이지 않게 얼굴을 가운데에 맞춘다.
const face = (n) => `transform:translateX(${-(brand.faceCenter?.[n] ?? 0.5) * 100}%)`

// 앱 화면 속 사진 자리를 캐릭터로 덮는다. 좌표는 375pt 화면 기준.
const photos = (p) => p ? `<div class="photos" style="top:${p.y}px;height:${p.h}px">${p.images
  .map((n) => `<i><img src="${ch(n)}"></i>`).join('')}${p.images.length > 2 ? '<b></b>' : ''}</div>` : ''

// 한 장에 둘이 같이 있는 그림이면 1개, 따로 있는 그림이면 2개를 넣는다.
const hero = (s) => !s.characters?.length ? '' : `<div class="hero n${s.characters.length}">${s.characters.map((c) => `<img src="${ch(c)}">`).join('')}</div>`

// 앱 화면을 폰에 넣는다. config의 device가 있으면 그 목업 이미지를, 없으면 검은 테두리를 쓴다.
const D = brand.device
if (D && !(Array.isArray(D.screen) && D.screen.length === 4)) fail('config.yaml의 device.screen은 [x, y, 너비, 높이]예요')
const phone = (s) => `<div class="phone"><div class="screen"><img src="${url(brand.screens, s.screen)}">${photos(s.photos)}${photos(s.photos2)}</div>${
  D ? `<img class="bezel" src="${url(D.frame)}">` : ''}</div>`
// 목업 화면 375pt에 맞춘 배율과 위치. 마스크는 파일 경로로는 안 읽혀서 data URL로 넣는다
const deviceCss = () => {
  const [x, y, w, h] = D.screen, k = 375 / w, size = (f) => fs.readFileSync(f).subarray(16, 24)
  const png = size(path.join(dir, D.frame)), fw = png.readUInt32BE(0), fh = png.readUInt32BE(4)
  return `.phone{position:absolute;top:356px;left:50%;transform:translateX(-50%);zoom:1.3;width:${fw * k}px;height:${fh * k}px;filter:drop-shadow(0 23px 27px rgba(${C.shadow},.3))}
.screen{position:absolute;left:${x * k}px;top:${y * k - (812 - h * k) / 2}px;width:375px;height:812px;overflow:hidden;background:#f1f1f3;-webkit-mask:url(data:image/png;base64,${fs.readFileSync(new URL(url(D.mask))).toString('base64')}) 0 0/100% 100% no-repeat}
.bezel{position:absolute;inset:0;width:100%;height:100%}`
}

const body = {
  cover: (s) => `<div class="eyebrow fit">${esc(s.eyebrow)}</div><h1 class="fit">${esc(s.title)}</h1>
    <p class="sub fit">${esc(s.sub)}</p>${hero(s)}`,
  closing: (s) => `<img class="logo" src="${url(brand.logo)}"><h1 class="fit">${esc(s.title)}</h1>
    <p class="sub fit">${esc(s.sub)}</p>${hero(s)}`,
  // 캐릭터 하나가 큰 말풍선으로 답한다.
  answer: (s) => `<div class="eyebrow fit">${esc(s.eyebrow)}</div>
    <div class="say fit"><h1>${esc(s.title)}</h1></div>
    <img class="solo" style="${face(s.character)}" src="${ch(s.character)}">`,
  // 두 캐릭터 중 하나를 고른다.
  choice: (s) => `<h1 class="fit">${esc(s.title)}</h1><div class="picks">${s.options.map((o) =>
    `<div class="pick"><img style="${face(o.character)}" src="${ch(o.character)}"><strong>${esc(o.name)}</strong><span>${esc(o.text)}</span></div>`).join('')}</div>
    ${s.sub ? `<p class="sub foot fit">${esc(s.sub)}</p>` : ''}`,
  // 흰 카드에 짧은 목록. start는 이어지는 번호.
  list: (s) => `<h1 class="fit">${esc(s.title)}</h1><ol class="card">${s.items.map((x, i) =>
    `<li><b>${(s.start ?? 1) + i}</b><span>${esc(x)}</span></li>`).join('')}</ol>
    ${s.character ? `<img class="under" src="${ch(s.character)}">` : ''}`,
  // 공지 한 장: 제목, 폰, 캐릭터.
  notice: (s) => `<div class="eyebrow fit">${esc(s.eyebrow)}</div><h1 class="fit">${esc(s.title)}</h1>
    <p class="sub fit">${esc(s.sub)}</p>
    ${phone(s)}
    ${s.character ? `<img class="stand ${s.characterSide}" src="${ch(s.character)}">` : ''}`,
  feature: (s) => `<h1 class="fit">${esc(s.title)}</h1>
    ${phone(s)}
    ${s.character ? `<img class="side ${s.characterSide}" src="${ch(s.character)}">` : ''}
    ${(s.callouts ?? []).map((c) => `<div class="callout fit ${c.side}" style="top:${c.y}px">${esc(c.text)}</div>`).join('')}`,
}

// 흰 곡선 하나가 모든 장을 지나가서, 넘길 때 이어져 보인다.
const n = data.slides.length
let d = `M -40 1120`
for (let i = 0; i < n; i++) {
  const x = i * W
  d += ` C ${x + 260} 1420, ${x + 560} 1240, ${x + 780} 900 S ${x + 1010} 560, ${x + 930} 520 S ${x + 800} 700, ${x + W} 760`
  if (i < n - 1) d += ` S ${x + W + 60} 1000, ${x + W + 90} 1130`
}
const line = (i) => brand.line === 'none' ? '' : `<svg class="line" viewBox="${i * W} 0 ${W} ${H}"><path d="${d}"/></svg>`

const css = `
@font-face{font-family:Title;src:url(${url(F.title)})}
@font-face{font-family:Body;src:url(${url(F.body)})}
*{box-sizing:border-box;margin:0}body{width:${W}px}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;text-align:center;color:${C.text};
  background:linear-gradient(125deg,${C.background.join(',')})}
.line{position:absolute;inset:0}.line path{fill:none;stroke:${brand.line};stroke-width:7;stroke-linecap:round;opacity:.75}
h1{position:relative;font:400 104px/1.18 Title;white-space:pre;width:max-content;margin:0 auto;letter-spacing:-1px}
.eyebrow{position:relative;font:40px/1 Body;color:${C.accent};width:max-content;margin:0 auto 26px;padding-top:112px}
.logo{position:relative;width:88px;height:88px;margin:92px auto 22px;display:block}
.sub{position:relative;font:40px/1.4 Body;color:${C.subtext};width:max-content;margin:26px auto 0}
.hero{position:absolute;left:0;right:0;bottom:90px;height:740px;display:flex;justify-content:center;align-items:flex-end}
.hero img{width:860px;height:100%;object-fit:contain;object-position:bottom}
.hero.n2 img{width:auto;height:590px;margin-bottom:-34px}
.hero.n2 img:last-child{height:430px;margin-left:-62px}
.feature h1{font-size:92px;padding-top:78px}
${D ? deviceCss() : `.phone{position:absolute;top:356px;left:50%;transform:translateX(-50%);padding:13px;border-radius:72px;background:#191a1f;box-shadow:0 30px 70px rgba(${C.shadow},.32)}
.screen{position:relative;width:375px;height:812px;zoom:1.3;border-radius:46px;overflow:hidden;background:#f1f1f3}`}
.screen>img{width:100%;height:100%;display:block}
.photos{position:absolute;left:28px;width:332px;overflow:hidden;background:#fff;display:flex;gap:8px}
.photos i{flex:none;width:108px;height:108px;border-radius:9px;background:linear-gradient(135deg,${C.photo.join(',')});overflow:hidden}
.photos i img{width:100%;height:100%;object-fit:contain;padding:6px}
.photos b{position:absolute;right:0;top:0;bottom:0;width:50px;background:linear-gradient(90deg,transparent,#fff)}
.callout{position:absolute;background:${C.surface};border-radius:${brand.calloutRadius}px;padding:24px 32px;font:36px/1.3 Body;white-space:pre;box-shadow:0 14px 36px rgba(${C.shadow},.22)}
.callout.left{left:56px}.callout.right{right:56px}
.callout:after{content:"";position:absolute;top:50%;width:24px;height:24px;background:${C.surface};transform:translateY(-50%) rotate(45deg);border-radius:4px}
.callout.left:after{right:-9px}.callout.right:after{left:-9px}
.side{position:absolute;bottom:36px;width:284px;height:400px;object-fit:contain;object-position:bottom}
.side.left{left:16px}.side.right{right:16px}
.say{position:relative;width:max-content;margin:64px auto 0;padding:52px 64px;background:${C.surface};border-radius:${brand.calloutRadius * 1.8}px;box-shadow:0 14px 36px rgba(${C.shadow},.22)}
.say h1{font-size:88px}
.say:after{content:"";position:absolute;bottom:-20px;left:calc(50% - 26px);width:52px;height:52px;background:${C.surface};transform:rotate(45deg);border-radius:8px}
.solo{position:absolute;left:50%;bottom:96px;height:600px}
.choice h1,.list h1{font-size:92px;padding-top:104px}
.picks{position:absolute;left:64px;right:64px;top:420px;display:flex;gap:32px}
.pick{flex:1;height:620px;padding:44px 24px 0;background:${C.surface};border-radius:${brand.calloutRadius * 1.5}px;box-shadow:0 14px 36px rgba(${C.shadow},.22)}
.pick img{display:block;height:300px;margin:20px 0 0 50%}
.pick strong{display:block;margin-top:30px;font:400 68px/1.2 Title}
.pick span{display:block;margin-top:14px;font:34px/1.35 Body;color:${C.subtext};white-space:pre-line}
.sub.foot{position:absolute;left:50%;transform:translateX(-50%);bottom:120px;margin:0;padding:16px 36px;border-radius:99px;background:${C.surface}}
.card{position:relative;list-style:none;width:920px;margin:56px auto 0;padding:20px 56px;background:${C.surface};border-radius:${brand.calloutRadius * 1.5}px;box-shadow:0 14px 36px rgba(${C.shadow},.22);text-align:left}
.card li{display:flex;gap:32px;align-items:center;min-height:152px;font:42px/1.4 Body;white-space:pre-line}
.card li+li{border-top:3px dashed ${C.photo[0]}}
.card b{flex:none;width:52px;font:400 72px/1 Title;color:${C.accent};text-align:center}
.under{position:absolute;left:50%;transform:translateX(-50%);bottom:64px;width:520px;height:360px;object-fit:contain;object-position:bottom}
.notice .eyebrow{padding-top:84px}.notice .phone{top:500px}
.stand{position:absolute;bottom:56px;height:400px;width:400px;object-fit:contain;object-position:bottom}
.stand.left{left:20px}.stand.right{right:20px}`

for (const [i, s] of data.slides.entries())
  if (!body[s.type]) fail(`${i + 1}장: 모르는 type "${s.type}" (가능: ${Object.keys(body).join(', ')})`)

const html = `<meta charset="utf-8"><style>${css}</style>` + data.slides
  .map((s, i) => `<section class="slide ${s.type}">${line(i)}${body[s.type](s)}</section>`).join('')

const out = path.join(dir, 'out', contentId)
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })
const page_ = path.join(out, 'preview.html')
fs.writeFileSync(page_, html)

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
try {
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  await page.goto(pathToFileURL(page_).href)
  await page.evaluate(() => document.fonts.ready)
  // 글자가 안전 영역(좌우 40px)을 벗어나거나 이미지가 깨지면 실패시킨다.
  const bad = await page.evaluate((W) => [
    ...[...document.querySelectorAll('.fit, .pick, .card li > span')].filter((e) => {
      const r = e.getBoundingClientRect(), n = e.closest('.slide').getBoundingClientRect()
      return r.left < 40 || r.right > W - 40 || r.bottom > n.bottom - 40 ||
        (e.matches('.pick') && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1))
    }).map((e) => `글자 넘침: ${e.textContent}`),
    ...[...document.images].filter((e) => !e.naturalWidth).map((e) => `이미지 깨짐: ${e.src}`),
  ], W)
  if (bad.length) throw new Error(bad.join('\n'))
  const slides = await page.locator('.slide').all()
  for (const [i, s] of slides.entries())
    await s.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 92 })
  // 전체를 한눈에 확인하는 이미지. 올리지 않는다.
  await page.setViewportSize({ width: n * 432, height: 540 })
  await page.addStyleTag({ content: `body{width:auto;display:flex;zoom:.4}.slide{flex:none}` })
  await page.screenshot({ path: path.join(out, 'sheet.png') })
  fs.writeFileSync(path.join(out, 'caption.txt'), data.caption + '\n')
  console.log(`${slides.length}장 → ${out}`)
} finally { await browser.close() }
