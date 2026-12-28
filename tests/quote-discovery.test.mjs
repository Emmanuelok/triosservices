import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';
import { readFileSync, existsSync } from 'node:fs';

const bundled = await build({
  stdin: { contents: "export * from './lib/service-finder'; export * from './lib/catalog'; export * from './lib/social-preview'; export { default as routes } from './app/sitemap';", resolveDir: process.cwd(), loader: 'ts' },
  bundle:true, platform:'node', format:'esm', write:false, tsconfig:'tsconfig.json'
});
const {groups, findServices, cleanSelection, draftLink, servicePath, quoteURL, SERVICES, CONTACT, routes, siteOrigin} =
  await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].contents).toString('base64'));

test('each service has one family, one real destination and one canonical sitemap entry',()=>{
  assert.deepEqual(groups.flatMap(g=>g.ids).sort(), SERVICES.map(s=>s.id).sort());
  assert.equal(siteOrigin,'https://triosservices.com');
  const urls = routes().map(r=>r.url);
  assert.ok(urls.every(u=>new URL(u).origin===siteOrigin));
  assert.equal(new Set(urls).size,urls.length);
  for (const s of SERVICES) assert.ok(urls.includes(siteOrigin+servicePath(s.id)));
  assert.equal(servicePath('moving'),'/moving');
});

test('common customer search terms, combined terms and no-match state',()=>{
  for (const [term,id] of [['Grass cutting','lawn'],['snow REMOVAL','snow'],['movers','moving'],['yard waste','hauling'],['spring clean-up','spring'],['walkways','walkways']]) {
    assert.ok(findServices(term).some(s=>s.id===id),term);
  }
  assert.equal(findServices('    ').length,SERVICES.length);
  assert.equal(findServices('tour booking').length,0);
});

test('a quote passes only selected real services and the chosen community',()=>{
  assert.deepEqual(cleanSelection(null),[]);
  assert.deepEqual(cleanSelection(['snow',0,'unknown','moving','snow']),['snow','moving']);
  assert.equal(quoteURL([]),'/book');
  const url=new URL(quoteURL(['snow','lawn','snow','garbage-id'],'St. John’s'),siteOrigin);
  assert.equal(url.searchParams.get('area'),'St. John’s');
  assert.equal(url.searchParams.get('services'),'snow,lawn');
  assert.equal(url.pathname,'/book');
});

test('email drafting preserves punctuation and line breaks without adding headers',()=>{
  const draft=draftLink('Question\r\n&bcc=extra','Driveway 10 × 8?\nA & B\n#2 + 10%');
  assert.equal(draft.long,false);
  const url=new URL(draft.href);
  assert.equal(url.pathname,CONTACT.email);
  assert.deepEqual([...url.searchParams.keys()],['subject','body']);
  assert.equal(url.searchParams.get('body'),'Driveway 10 × 8?\r\nA & B\r\n#2 + 10%');
  assert.doesNotMatch(url.searchParams.get('subject'),/[\r\n]/);
  assert.doesNotThrow(()=>draftLink('A','B\ud800'));
});

test('long move inventories are never silently truncated in a mail link',()=>{
  const long=draftLink('Moving','Inventory item: chair, fragile\n'.repeat(100));
  assert.equal(long.long,true);
  assert.ok(long.href.length<1800);
  const message=new URL(long.href).searchParams.get('body');
  assert.doesNotMatch(message,/chair/);
  assert.match(message,/attach/i);
});

test('all four hero scenes are local, with both mobile and desktop film available',()=>{
  const hero=readFileSync('components/cinematic-hero.tsx','utf8');
  const media=[...hero.matchAll(/(?:image: '|src=")(\/[^"']+\.(?:webp|mp4))/g)].map(m=>m[1]);
  assert.equal(media.length,6);
  for (const file of media) assert.ok(existsSync('public'+file),file);
});
