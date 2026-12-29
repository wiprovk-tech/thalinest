#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';

const BUCKET = 'dish-images';
const MAX_BYTES = 8 * 1024 * 1024;
const MIME_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const LICENSES = new Set(['cc0', 'by', 'by-sa', 'pdm']);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const required = name => {
  if (!process.env[name]) throw new Error('Missing environment variable: ' + name);
  return process.env[name];
};
const normalize = value => String(value || '').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const meaningful = value => normalize(value).split(/\s+/)
  .filter(w => w.length > 2 && !['the','with','and','style','indian','dish','food','recipe'].includes(w));

async function request(url, options = {}) {
  let response;
  for (let attempt = 0; attempt < 6; attempt++) {
    response = await fetch(url, { ...options, headers: {
      'User-Agent': 'ThaliNestDishImageIndexer/1.0 (https://thalinest.in)',
      ...(options.headers || {}),
    }});
    if (response.status !== 429 && response.status < 500) return response;
    await wait(Math.min(60000, 2000 * (2 ** attempt)));
  }
  return response;
}

function scoreResult(result, dish) {
  const title = normalize(result.title);
  const tags = (result.tags || []).map(t => normalize(t.name)).join(' ');
  const text = title + ' ' + tags;
  const terms = meaningful(dish);
  if (!terms.length) return 0;
  const hits = terms.filter(term => text.includes(term));
  const exact = title.includes(normalize(dish)) ? 8 : 0;
  const phrase = terms.length > 1 && text.includes(terms.join(' ')) ? 5 : 0;
  return exact + phrase + hits.length * 2 + (result.width >= 700 && result.height >= 500 ? 1 : 0);
}

async function searchOpenverse(name, localName, description, ingredients) {
  const queries = [
    [name, localName].filter(Boolean).join(' '),
    [name, 'Indian food'].join(' '),
  ];
  let all = [];
  for (const q of [...new Set(queries)]) {
    const url = new URL('https://api.openverse.org/v1/images/');
    url.search = new URLSearchParams({
      q, license: 'cc0,by,by-sa,pdm', page_size: '20',
      mature: 'false', filter_dead: 'true',
    });
    const response = await request(url);
    if (!response.ok) throw new Error('Openverse HTTP ' + response.status + ' for ' + name);
    const payload = await response.json();
    all.push(...(payload.results || []));
    await wait(250);
  }
  const seen = new Set();
  return all.map(item => ({ ...item, _score: scoreResult(item, name) }))
    .filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return LICENSES.has(String(item.license || '').toLowerCase()) &&
        item.url && item.foreign_landing_url &&
        ['jpg','jpeg','png','webp'].includes(String(item.filetype || '').toLowerCase()) &&
        item._score >= 2 &&
        (!item.filesize || item.filesize <= MAX_BYTES);
    })
    .sort((a,b) => b._score - a._score);
}

async function ensureBucket(supabase) {
  const { data, error } = await supabase.storage.getBucket(BUCKET);
  if (!error && data) return;
  if (error && error.statusCode !== '404' && error.status !== 404) throw error;
  const { error: createError } = await supabase.storage.createBucket(BUCKET, {
    public: true, fileSizeLimit: MAX_BYTES,
    allowedMimeTypes: Object.keys(MIME_EXT),
  });
  if (createError && !/already exists|duplicate/i.test(createError.message)) throw createError;
}

async function uploadOne(supabase, table, row, candidate) {
  const response = await request(candidate.url);
  if (!response.ok) throw new Error('Image download HTTP ' + response.status);
  const mime = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
  if (!MIME_EXT[mime]) throw new Error('Unsupported image MIME: ' + mime);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_BYTES) throw new Error('Image outside size limit');
  const path = table + '/' + row.id + '.' + MIME_EXT[mime];
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, bytes, {
    contentType: mime, cacheControl: '31536000', upsert: true,
  });
  if (uploadError) throw uploadError;
  const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const check = await request(publicData.publicUrl, { method: 'HEAD' });
  if (!check.ok || !(check.headers.get('content-type') || '').startsWith('image/')) {
    throw new Error('Public URL verification failed: HTTP ' + check.status);
  }
  const credit = candidate.creator || 'Unknown creator';
  const license = String(candidate.license || '').toUpperCase() +
    (candidate.license_version ? ' ' + candidate.license_version : '');
  const update = {
    image_url: publicData.publicUrl,
    image_alt: row.name + ' — Indian regional dish',
    image_credit: credit,
    image_source_url: candidate.foreign_landing_url,
    image_license: license + ' — ' + candidate.license_url,
    image_status: 'needs_review',
  };
  const { error: updateError } = await supabase.from(table).update(update)
    .eq('id', row.id).is('image_url', null);
  if (updateError) throw updateError;
  return { path, url: publicData.publicUrl, title: candidate.title, license, score: candidate._score };
}

async function main() {
  const limit = Math.max(1, Math.min(500, Number(process.env.IMAGE_LIMIT || 300)));
  const supabase = createClient(required('SUPABASE_URL'), required('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  await ensureBucket(supabase);
  const tasks = [];
  for (const table of ['recipes', 'regional_dishes']) {
    const columns = table === 'recipes'
      ? 'id,name,slug,description,image_url'
      : 'id,name,slug,local_name,description,staple_ingredients,image_url';
    const { data, error } = await supabase.from(table)
      .select(columns)
      .is('image_url', null).order('name').limit(limit);
    if (error) throw new Error(table + ' select failed: ' + error.message);
    for (const row of data || []) tasks.push({ table, row });
  }
  console.log('Missing-image rows queued: ' + tasks.length);
  let uploaded = 0, noMatch = 0, failed = 0;
  const report = [];
  for (const { table, row } of tasks) {
    try {
      const candidates = await searchOpenverse(row.name, row.local_name, row.description, row.staple_ingredients);
      if (!candidates.length) {
        noMatch++;
        report.push({ table, id: row.id, name: row.name, status: 'no-relevant-openverse-match' });
        console.log('NO MATCH: ' + table + ' / ' + row.name);
        continue;
      }
      const chosen = candidates[0];
      const result = await uploadOne(supabase, table, row, chosen);
      uploaded++;
      report.push({ table, id: row.id, name: row.name, status: 'uploaded-needs-editorial-review', ...result });
      console.log('UPLOADED: ' + table + ' / ' + row.name + ' — ' + chosen.title);
    } catch (error) {
      failed++;
      report.push({ table, id: row.id, name: row.name, status: 'error', error: error.message });
      console.error('FAILED: ' + table + ' / ' + row.name + ' — ' + error.message);
    }
    await wait(350);
  }
  const fs = await import('node:fs/promises');
  await fs.writeFile('dish-image-ingestion-report.json', JSON.stringify({
    generatedAt: new Date().toISOString(), source: 'Openverse API',
    total: tasks.length, uploaded, noMatch, failed, rows: report,
  }, null, 2) + '\n');
  console.log(JSON.stringify({ total: tasks.length, uploaded, noMatch, failed }));
  if (failed && uploaded === 0) process.exitCode = 1;
}
main().catch(error => { console.error(error); process.exitCode = 1; });
