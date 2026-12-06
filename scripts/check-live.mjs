import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const origin = process.argv[2];
if (origin !== 'https://nasaqfb.com') throw new Error('This release check targets the official NASAQ domain.');
const routes = ['/ar', '/en', '/ar/services', '/en/services', '/ar/concepts', '/en/concepts', '/ar/engagements', '/en/deliverables'];
const assets = new Set();
const etBuild = await readFile(new URL('../public/ET/index.html', import.meta.url), 'utf8');
const etVersion = etBuild.match(/<meta name="nasaq-et-release" content="([a-f0-9]{64})">/)?.[1];
assert.ok(etVersion, 'Email Studio build marker missing');
for (const path of ['/ET', '/ET/']) {
  const response = await fetch(new URL(path, origin), {
    redirect: 'manual', headers: {'Cache-Control': 'no-cache'}, signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') || '', /text\/html/i, path);
  const html = await response.text();
  assert.equal(html.match(/<meta name="nasaq-et-release" content="([a-f0-9]{64})">/)?.[1], etVersion, 'Unexpected Email Studio release on ' + path);
  for (const id of ['choose-stage', 'facts-stage', 'review-stage', 'free-topic', 'nav-library', 'body', 'nav-runs', 'run-workspace']) {
    assert.ok(html.includes('id="' + id + '"'), path + ' lacks ' + id);
  }
  console.log('Email Studio release, guided composer and run workspace verified on ' + origin + path);
}
// The campaign has independent English and Arabic routes, outside the catalogue.
for (const [path, lang, dir] of [['/GA-MEP', 'en', 'ltr'], ['/ar/GA-MEP', 'ar', 'rtl']]) {
  const response = await fetch(new URL(path, origin), {
    redirect: 'manual', headers: {'Cache-Control': 'no-cache'}, signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') || '', /text\/html/i, path);
  const html = await response.text();
  assert.match(html, new RegExp('<html[^>]*lang="' + lang + '"[^>]*dir="' + dir + '"'), path);
  assert.match(html, /<main\b[^>]*\bid="ga-mep-main"/, path);
  const canonical = html.match(/<link\b(?=[^>]*\brel="canonical")[^>]*>/i)?.[0];
  assert.ok(canonical?.includes('href="' + origin + path + '"'), path);
  assert.match(html, /<img\b[^>]*src="\/ga-mep-media\/hero\.webp"/, path);
  assert.ok(html.includes(lang === 'en' ? 'around your concept.' : 'يبدأ بفكرة مشروعك.'), path);
  const exampleLabel = lang === 'en' ? 'Example layout for a bakery café' : 'مثال تطبيقي لمخطط مخبز ومقهى';
  const ovenQuestion = lang === 'en' ? 'Where does the oven go?' : 'أين نضع الفرن؟';
  assert.ok(html.includes('<p class="gm-eyebrow">' + exampleLabel + '</p>'), path);
  assert.ok(html.includes('<h2 id="drawing-heading">' + ovenQuestion + '</h2>'), path);
  assert.ok(html.includes('/ga-mep-media/share.jpg?v=counter'), path);
  assert.ok(html.includes('/ga-mep-media/NASAQ_Kitchen_Planning_GA_MEP.pdf'), path);
  console.log('GA + MEP page verified ' + path);
}
const campaignImages = [
  ['hero.webp', 'image/webp'], ['hero-small.webp', 'image/webp'], ['share.jpg', 'image/jpeg'], ['NASAQ_Kitchen_Planning_GA_MEP.pdf', 'application/pdf'],
  ...['flow', 'equipment', 'services'].flatMap(layer =>
    ['en', 'ar'].map(lang => [layer + '-' + lang + '.svg', 'image/svg+xml'])),
];
for (const [file, mime] of campaignImages) {
  const path = '/ga-mep-media/' + file;
  const response = await fetch(new URL(path, origin), {
    redirect: 'manual', headers: {'Cache-Control': 'no-cache'}, signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get('content-type')?.split(';')[0], mime, path);
  const deployed = Buffer.from(await response.arrayBuffer());
  const expected = await readFile(new URL('../public' + path, import.meta.url));
  assert.ok(deployed.equals(expected), 'Deployed asset differs from the release: ' + path);
  console.log('GA + MEP asset verified ' + path);
}
for (const path of routes) {
  const response = await fetch(new URL(path, origin), {headers:{'Cache-Control':'no-cache'}, signal:AbortSignal.timeout(30000)});
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.match(html, new RegExp(`<html[^>]*lang="${path.split('/')[1]}"`), path);
  if (path === '/en') for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"?]+\.(?:css|js))"/g)) assets.add(match[1]);
  if (path === '/ar' || path === '/en') assert.ok(html.includes('home-concepts-simple-v2'), `Official domain is not serving the current release: ${path}`);
  else assert.ok(html.includes('page-hero-visual'), `Dedicated page missing: ${path}`);
  console.log('OK '+path);
}
assert.ok([...assets].some(path=>path.endsWith('.css')), 'Homepage must load its stylesheet');
assert.ok([...assets].some(path=>path.endsWith('.js')), 'Homepage must load its client scripts');
for (const path of assets) {
  const response = await fetch(new URL(path, origin), {signal:AbortSignal.timeout(30000)});
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') || '', path.endsWith('.css') ? /text\/css/ : /(?:application|text)\/javascript/, path);
  await response.arrayBuffer();
  console.log('OK '+path);
}

// The investor page and files must refuse anonymous and incorrect credentials.
for (const path of ['/FOH', '/FOH?_rsc=security-check', '/foh/NASAQ_FOH_Partnership_Introduction.pdf', '/foh/NASAQ_FOH_Partnership_Introduction.pptx', '/foh/slides/slide-01.webp']) {
  for (const authorization of ['', 'Basic '+Buffer.from('Investor:incorrect').toString('base64')]) {
    const response=await fetch(new URL(path,origin),{headers:{Authorization:authorization,'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});
    assert.equal(response.status,401,path);
    assert.equal(response.headers.get('www-authenticate'),null,'No browser credential popup');
    assert.equal(response.headers.get('referrer-policy'),'same-origin','Form login must preserve the browser Origin');
    assert.match(response.headers.get('cache-control')||'',/no-store/);
    assert.match(response.headers.get('x-robots-tag')||'',/noindex/);
    const loginHtml=await response.text();assert.doesNotMatch(loginHtml,/105,000|55,500|52.9%/);assert.ok(loginHtml.includes('value="Investor" readonly'));assert.ok(loginHtml.includes('action="/FOH/access"'));assert.doesNotMatch(loginHtml, /name="password"[^>]*value=/);
  }
  console.log('Protected '+path);
}

// Reproduce HTML form navigation with privacy-hidden Origin, without using a real password.
for(const [site,expected] of [['same-origin',401],['cross-site',400]]) {
 const response=await fetch(new URL('/FOH/access',origin),{method:'POST',redirect:'manual',headers:{Origin:'null','Sec-Fetch-Site':site,'Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({username:'Investor',password:'invalid-release-check'}),signal:AbortSignal.timeout(30000)});
 assert.equal(response.status,expected,site+' form validation');
 if(site==='same-origin')assert.match(await response.text(),/Incorrect password/);
 else await response.body?.cancel();
 console.log('Browser form '+site+' validated');
}


// ASMAA v8.4: Public preview is a separate release surface. The NASAQ homepage
// checks above must not be treated as evidence that /Asmaa itself is deployed.
const {createHash}=await import('node:crypto')
const previewPaths=['/Asmaa','/Asmaa/updates','/Asmaa/sources','/Asmaa/health.html']
for(const path of previewPaths){
  const response=await fetch(new URL(path,origin),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)})
  assert.equal(response.status,200,path)
  assert.match(response.headers.get('content-type')||'',/text\/html/i,path)
  const page=await response.text()
  assert.ok(page.toLowerCase().includes('noindex'),path+' must be preview-only')
  if(path==='/Asmaa')assert.ok(page.includes('/Asmaa/experience.html'),'The preview iframe is absent')
  if(path.endsWith('/updates'))assert.ok(page.includes('المصادر والمنهج'),'The public source-reference page is absent')
  console.log('ASMAA OK '+path)
}
const manifestResponse=await fetch(new URL('/Asmaa/release.json',origin),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)})
assert.equal(manifestResponse.status,200,'/Asmaa/release.json')
const release=await manifestResponse.json()
assert.equal(release.release,'v8.7-reader-links','The official site has an outdated /Asmaa release')
assert.equal(release.scholarlyApproved,false)
assert.equal(release.containsCMS,false)
assert.match(release.sha256,/^[a-f0-9]{64}$/)
const experienceResponse=await fetch(new URL('/Asmaa/experience.html',origin),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)})
assert.equal(experienceResponse.status,200,'/Asmaa/experience.html')
assert.match(experienceResponse.headers.get('content-type')||'',/text\/html/i)
const experienceBytes=Buffer.from(await experienceResponse.arrayBuffer())
assert.ok(experienceBytes.length>100000,'Truncated Asmaa interactive HTML')
assert.equal(createHash('sha256').update(experienceBytes).digest('hex'),release.sha256,'Public preview differs from approved source')
console.log('ASMAA release and byte-level integrity verified: '+release.release)

// Verify the editorial reading asset, not merely the outer HTML shell.
const sourceResponse=await fetch(new URL('/Asmaa/editorial-content.js',origin),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)})
assert.equal(sourceResponse.status,200,'/Asmaa/editorial-content.js')
const sourceText=await sourceResponse.text()
assert.ok(sourceText.length>15000,'Incomplete editorial reading asset')
assert.ok(sourceText.includes('const entries=')&&sourceText.includes('const TOPICS='),'Sourced reading data missing')
assert.ok(sourceText.includes('islamweb.net')&&sourceText.includes('islamway.net'),'Attribution sources missing')
assert.equal(createHash('sha256').update(sourceText).digest('hex'),release.editorialSha256,'Published reading script differs from release manifest')
assert.ok(sourceText.includes('readerShareLink(')&&sourceText.includes('copyReadingLink('),'Reader permalink controls are missing')
console.log('ASMAA sourced-reading assets verified')

const homeResponse=await fetch(new URL('/Asmaa/experience.html',origin),{signal:AbortSignal.timeout(30000),headers:{'Cache-Control':'no-cache'}})
const homeHTML=await homeResponse.text()
assert.ok(homeHTML.includes('id="discover"')&&homeHTML.includes('data-i18n="ilhad1Title"'),'02 / 05 section missing the ilhad topic')
assert.ok(homeHTML.includes('data-i18n="practice2Title"')&&homeHTML.includes('data-i18n="practice4Title"'),'03 / 05 practical topics missing')
const sourcesSection=homeHTML.split('id="sources"')[1]?.split('</section>')[0] || ''
assert.ok(sourcesSection.includes('href="/Asmaa/sources"'),'05 / 05 must link to sources page')
assert.ok(!sourcesSection.includes('class="source-links"'),'05 / 05 must not list detailed references')
console.log('ASMAA five-section homepage arrangement verified')
