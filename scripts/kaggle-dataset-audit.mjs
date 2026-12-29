#!/usr/bin/env node
// Build a conservative dish-to-class audit for the free Massive Indian Food Dataset.
// This is an audit only: it deliberately does NOT download/re-host Google-Images-sourced photos.
const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!BASE || !KEY) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
const DATASET = 'https://huggingface.co/datasets/bharat-raghunathan/indian-foods-dataset';
const CLASSES = {
  biryani: ['biryani','biriyani'],
  cholebhature: ['chole bhature','chola bhatura','chole batura'],
  dabeli: ['dabeli','kutchi dabeli'],
  dal: ['dal','daal','dalma','dal makhani','dal tadka','sambar','rasam','kadhi','khar'],
  dhokla: ['dhokla','khaman'],
  dosa: ['dosa','dosai','pesarattu','adai'],
  jalebi: ['jalebi','jilabi'],
  kathiroll: ['kathi roll','kati roll','frankie'],
  kofta: ['kofta','malai kofta'],
  naan: ['naan','kulcha','roti','chapati','paratha','puri','poori','bhakri'],
  pakora: ['pakora','pakoda','bhajiya','bhajji'],
  paneer: ['paneer','chhena','chenna'],
  panipuri: ['pani puri','golgappa','gupchup'],
  pavbhaji: ['pav bhaji','pao bhaji'],
  vadapav: ['vada pav','wada pav'],
};
const norm = s => String(s || '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
async function rows(table) {
  let out = [], offset = 0;
  while (true) {
    const url = new URL('/rest/v1/' + table, BASE);
    url.searchParams.set('select', 'id,name,slug,image_url');
    if (table === 'recipes') url.searchParams.set('is_published','eq.true');
    url.searchParams.set('order','name.asc');
    const res = await fetch(url, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, Range: offset + '-' + (offset+499) } });
    if (!res.ok) throw new Error(table + ' query failed: ' + res.status + ' ' + await res.text());
    const batch = await res.json(); out.push(...batch);
    if (batch.length < 500) break;
    offset += 500;
  }
  return out;
}
function match(name) {
  const n = ' ' + norm(name) + ' ';
  const hits = [];
  for (const [label, aliases] of Object.entries(CLASSES)) {
    for (const alias of aliases) {
      const a = ' ' + norm(alias) + ' ';
      if (n.includes(a)) { hits.push({ label, alias }); break; }
    }
  }
  return hits;
}
const csv = rows => rows.map(row => row.map(v => '"' + String(v ?? '').replace(/"/g,'""') + '"').join(',')).join('\n') + '\n';
const [recipes, regional] = await Promise.all([rows('recipes'), rows('regional_dishes')]);
const entries = [
  ...recipes.map(r => ({table:'recipes',...r})),
  ...regional.map(r => ({table:'regional_dishes',...r})),
];
const manifest = entries.map(r => {
  const hits = match(r.name);
  return { table:r.table, id:r.id, name:r.name, slug:r.slug, image_url:r.image_url || '',
    candidate_classes:hits.map(h=>h.label).join(';'),
    matched_aliases:hits.map(h=>h.alias).join(';'),
    audit_status:hits.length ? 'candidate_match_review_required' : 'no_class_match',
    dataset_url:DATASET,
    note:'Dataset labels are coarse. Verify dish identity and original image rights before production use.' };
});
const header = ['table','id','name','slug','existing_image_url','candidate_classes','matched_aliases','audit_status','dataset_url','note'];
const counts = Object.fromEntries(Object.keys(CLASSES).map(k => [k, manifest.filter(r=>r.candidate_classes.split(';').includes(k)).length]));
const fs = await import('node:fs/promises');
await fs.mkdir('artifacts',{recursive:true});
await fs.writeFile('artifacts/kaggle-dish-match-manifest.csv',csv([header,...manifest.map(r=>[r.table,r.id,r.name,r.slug,r.image_url,r.candidate_classes,r.matched_aliases,r.audit_status,r.dataset_url,r.note])]));
await fs.writeFile('artifacts/kaggle-dataset-audit.json',JSON.stringify({
 generated_at:new Date().toISOString(), dataset:DATASET, dataset_license_label:'CC0-1.0 (dataset card)',
 source_caveat:'Dataset card says images were collected by scraping Google Images. The dataset-level CC0 declaration does not independently prove rights to every underlying photograph.',
 rows_total:manifest.length, rows_with_existing_image:manifest.filter(r=>r.image_url).length,
 candidate_matches:manifest.filter(r=>r.candidate_classes).length,
 no_class_match:manifest.filter(r=>!r.candidate_classes).length, class_candidate_counts:counts,
 production_import_enabled:false, rows:manifest
},null,2)+'\n');
console.log(JSON.stringify({rows:manifest.length,existing_images:manifest.filter(r=>r.image_url).length,candidate_matches:manifest.filter(r=>r.candidate_classes).length,unmatched:manifest.filter(r=>!r.candidate_classes).length,class_counts:counts},null,2));
