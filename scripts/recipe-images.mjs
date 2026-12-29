#!/usr/bin/env node
/**
 * Discover openly licensed Wikimedia Commons images for published recipes,
 * then upload only manually approved candidates to Supabase Storage.
 *
 * Required environment:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY (server-side only; never commit or expose)
 *
 * Usage:
 *   node scripts/recipe-images.mjs --discover --limit 12
 *   # Review recipe-image-candidates.json and set approved: true only where
 *   # the actual photograph matches the dish and the licence is acceptable.
 *   node scripts/recipe-images.mjs --apply recipe-image-candidates.json
 */
import { createClient } from '@supabase/supabase-js';
import { readFile, writeFile } from 'node:fs/promises';

const BUCKET = 'dish-images';
const MANIFEST = 'recipe-image-candidates.json';
const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const LICENSE_OK = /^(CC BY(?:-SA)? 4\.0|CC0 1\.0|Public domain|Public domain mark)/i;\n\n// Search aliases improve Commons recall without relaxing the dish-name approval rule.
const DISH_ALIASES = {
  'Andaman Coconut Fish Curry': ['Andaman fish curry', 'coconut fish curry'],
  'Assamese Khar with Raw Papaya': ['papaya khar', 'khar Assamese'],
  'Awadhi Mutton Dum Biryani': ['Awadhi biryani', 'mutton dum biryani'],
  'Chana Madra': ['Chana madra', 'Himachali madra'],
  'Chandigarh Naan with Chana': ['chole naan', 'chana naan'],
  'Dadra & Nagar Haveli Suran Bhaji': ['suran bhaji', 'elephant foot yam curry'],
  'Dhuska': ['Dhuska', 'Jharkhand dhuska'],
  'Faraa': ['Fara rice dumpling', 'Chhattisgarhi fara'],
  'Garhwali Chainsoo': ['Chainsoo', 'Pahadi chainsoo'],
  'Goan Fish Curry (Xitt Kodi)': ['Goan fish curry', 'xitt kodi'],
  'Gujarati Dal Dhokli': ['Dal dhokli', 'Gujarati dal dhokli'],
  'Gutti Vankaya Kura': ['Gutti vankaya', 'stuffed brinjal Andhra'],
  'Haryanvi Bajra Roti with Bathua Raita': ['bajra roti', 'bathua raita'],
  'Khasi Jadoh': ['Jadoh', 'Khasi rice pork'],
  'Kongunadu Arisi Paruppu Sadam': ['arisi paruppu sadam', 'Kongunadu rice dal'],
  'Kuzhi Paniyaram': ['Kuzhi paniyaram', 'Kuzhi appam'],
  'Ladakhi Paba with Tangtur': ['Ladakhi paba', 'paba tangtur'],
  'Lakshadweep Kilanji': ['Kilanji', 'Lakshadweep kilanji'],
  'Lakshadweep Maas Riha': ['Maas riha', 'Lakshadweep fish curry'],
  'Malwa Bhutte ka Kees': ['Bhutte ka kees', 'Indori bhutte ka kees'],
  'Manipuri Vegetable Eromba': ['Eromba', 'Manipuri eromba'],
  'Methi Thepla': ['Methi thepla', 'fenugreek thepla'],
  'Mizo Vegetable Bai': ['Mizo bai', 'bai vegetable stew'],
  'Monpa Zan Millet Porridge': ['Monpa zan', 'zan millet porridge'],
  'Neer Dosa': ['Neer dosa', 'Mangalorean neer dosa'],
  'Old Delhi Nalli Nihari': ['Nalli nihari', 'Delhi nihari'],
  'Pesarattu': ['Pesarattu', 'pesara attu'],
  'Puducherry Kari Meen Varuval': ['Kari meen varuval', 'fish fry Tamil'],
  'Puttu with Kadala Curry': ['Puttu', 'puttu kadala curry'],
  'Sarva Pindi': ['Sarva pindi', 'sakinalu pancake'],
  'Sattu Paratha': ['Sattu paratha', 'Bihari sattu paratha'],
  'Seasonal Vegetable Poriyal': ['vegetable poriyal', 'Tamil poriyal'],
  'Seasonal Vegetable Sabzi': ['Indian vegetable sabzi', 'mixed vegetable sabzi'],
  'Steamed Rice': ['steamed rice', 'cooked white rice'],
  'Surti Undhiyu': ['Surti undhiyu', 'Gujarati undhiyu'],
  'Vegetable Thukpa': ['vegetable thukpa', 'Tibetan thukpa'],
  'Naga Axone Pork': ['naga smoked pork', 'axone pork'],
  'Ragi Mudde with Saaru': ['ragi mudde', 'ragi ball saaru'],
};

function arg(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}
function has(name) { return process.argv.includes(name); }
function plain(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}
function extension(mime) {
  return mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : 'webp';
}
function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}
async function commonsCandidates(recipe) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: [recipe.name, ...(DISH_ALIASES[recipe.name] ?? [])].map(value => '"' + value + '"').join(' OR '),
    gsrnamespace: '6',
    gsrlimit: '8',
    prop: 'imageinfo',
    iiprop: 'url|mime|size|extmetadata',
    iiurlwidth: '1200',
    format: 'json',
    origin: '*',
  });
  let response;
  for (let attempt = 0; attempt < 7; attempt++) {
    response = await fetch(url, {
      headers: {
        'User-Agent': 'ThaliNestRecipeImageResearch/1.0 (recipe image attribution and licensing review; contact: thalinest.in)',
      },
    });
    if (response.status !== 429 && response.status < 500) break;
    if (attempt === 6) break;
    const retryAfter = Number(response.headers.get('retry-after') || 0);
    const delay = retryAfter > 0 ? retryAfter * 1000 : Math.min(60000, 3000 * (2 ** attempt));
    console.warn(`Wikimedia rate limit/server response ${response.status}; retrying in ${Math.ceil(delay / 1000)}s`);
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  if (!response?.ok) throw new Error(`Commons search failed (${response?.status ?? 'no response'}) for ${recipe.name}`);
  const payload = await response.json();
  return Object.values(payload.query?.pages ?? {}).flatMap(page => {
    const info = page.imageinfo?.[0];
    if (!info || !ALLOWED_MIME.has(info.mime) || info.size > MAX_BYTES) return [];
    const meta = info.extmetadata ?? {};
    const license = plain(meta.LicenseShortName?.value);
    const licenseUrl = plain(meta.LicenseUrl?.value);\n    const description = plain(meta.ImageDescription?.value || meta.ObjectName?.value || '');
    const artist = plain(meta.Artist?.value || meta.Credit?.value);
    if (!LICENSE_OK.test(license) || !licenseUrl || !artist || !info.url) return [];
    return [{
      fileTitle: page.title,\n      description,
      descriptionPage: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replaceAll(' ', '_'))}`,
      downloadUrl: info.thumburl || info.url,
      mime: info.mime,
      bytes: info.size,
      license,
      licenseUrl,
      artist,
      credit: artist,
      approved: false,
    }];
  });
}

async function discover() {
  const supabase = createClient(requiredEnv('SUPABASE_URL'), requiredEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const limit = Math.max(1, Math.min(60, Number(arg('--limit', '12')) || 12));
  const { data: recipes, error } = await supabase.from('recipes')
    .select('id,name,slug,image_url,image_status')
    .eq('is_published', true)
    .is('image_url', null)
    .order('name')
    .limit(limit);
  if (error) throw error;

  const entries = [];
  for (const recipe of recipes ?? []) {
    try {
      const candidates = await commonsCandidates(recipe);
      entries.push({ recipeId: recipe.id, recipeName: recipe.name, slug: recipe.slug, approved: false, candidates });
      console.log(`Found ${candidates.length} licence-screened candidates: ${recipe.name}`);
    } catch (error) {
      entries.push({ recipeId: recipe.id, recipeName: recipe.name, slug: recipe.slug, approved: false, candidates: [], discoveryError: error.message });
      console.warn(`Could not search ${recipe.name}: ${error.message}`);
    }
    // Be polite to Commons and avoid bursty requests.
    await new Promise(resolve => setTimeout(resolve, 1800));
  }
  await writeFile(MANIFEST, JSON.stringify({
    generatedAt: new Date().toISOString(),
    source: 'Wikimedia Commons API',
    reviewInstructions: 'Inspect each candidate photograph and its file page. Set entry.approved=true and candidate.approved=true for exactly one suitable candidate per recipe. Do not approve a mismatched image.',
    entries,
  }, null, 2) + '\n');
  console.log(`Wrote ${MANIFEST}. Nothing has been uploaded or changed in the database.`);
}

async function ensureBucket(supabase) {
  const { data: existing, error: getError } = await supabase.storage.getBucket(BUCKET);
  if (!getError && existing) return;
  if (getError && getError.statusCode !== '404' && getError.status !== 404) {
    throw new Error(`Could not inspect Storage bucket: ${getError.message}`);
  }
  const { error } = await supabase.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: MAX_BYTES,
    allowedMimeTypes: [...ALLOWED_MIME],
  });
  if (error && !/already exists|duplicate/i.test(error.message)) throw error;
}

async function fetchWithRetry(url, options = {}, label = 'resource') {
  let response;
  for (let attempt = 0; attempt < 7; attempt++) {
    response = await fetch(url, options);
    if (response.status !== 429 && response.status !== 503) return response;
    if (attempt === 6) break;
    const retryAfter = Number(response.headers.get('retry-after') || 0);
    const delay = retryAfter > 0 ? retryAfter * 1000 : Math.min(120000, 10000 * (2 ** attempt));
    console.warn(`${label}: HTTP ${response.status}; respecting rate limit and retrying in ${Math.ceil(delay / 1000)}s`);
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  return response;
}

async function applyManifest() {
  const file = arg('--apply', MANIFEST);
  const manifest = JSON.parse(await readFile(file, 'utf8'));
  const supabase = createClient(requiredEnv('SUPABASE_URL'), requiredEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  await ensureBucket(supabase);
  let uploaded = 0;
  let skipped = 0;

  for (const entry of manifest.entries ?? []) {
    const approved = (entry.candidates ?? []).filter(candidate => candidate.approved === true);
    if (entry.approved !== true || approved.length !== 1) {
      skipped++;
      console.log(`Skipped (needs exactly one manually approved candidate): ${entry.recipeName}`);
      continue;
    }
    const candidate = approved[0];
    if (!LICENSE_OK.test(candidate.license) || !candidate.licenseUrl || !candidate.artist ||
        !candidate.descriptionPage || !candidate.downloadUrl || !ALLOWED_MIME.has(candidate.mime)) {
      throw new Error(`Candidate metadata failed safety checks: ${entry.recipeName}`);
    }
    let download;
    try {
      download = await fetchWithRetry(candidate.downloadUrl, {
        headers: { 'User-Agent': 'ThaliNestRecipeImageResearch/1.0 (licensed image download; https://thalinest.in)' },
      }, entry.recipeName);
      if (!download?.ok) throw new Error(`HTTP ${download?.status ?? 'no response'}`);
    } catch (error) {
      skipped++;
      console.warn(`Skipped for retry on a later run (download unavailable): ${entry.recipeName}: ${error.message}`);
      continue;
    }
    const mime = (download.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (mime !== candidate.mime || !ALLOWED_MIME.has(mime)) {
      throw new Error(`Unexpected image content type for ${entry.recipeName}: ${mime}`);
    }
    const bytes = Buffer.from(await download.arrayBuffer());
    if (!bytes.length || bytes.length > MAX_BYTES) throw new Error(`Image size outside limit for ${entry.recipeName}`);

    const path = `recipes/${entry.slug}.${extension(mime)}`;
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, bytes, {
      contentType: mime,
      cacheControl: '31536000',
      upsert: true,
    });
    if (uploadError) throw uploadError;

    const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
    const verify = await fetch(publicData.publicUrl, { method: 'HEAD' });
    if (!verify.ok || !(verify.headers.get('content-type') || '').startsWith('image/')) {
      throw new Error(`Uploaded image could not be verified publicly for ${entry.recipeName} (HTTP ${verify.status})`);
    }

    const { error: updateError } = await supabase.from('recipes').update({
      image_url: publicData.publicUrl,
      image_alt: `${entry.recipeName} — regional Indian dish`,
      image_credit: candidate.credit || candidate.artist,
      image_source_url: candidate.descriptionPage,
      image_license: `${candidate.license} — ${candidate.licenseUrl}`,
      image_status: 'needs_review',
    }).eq('id', entry.recipeId).eq('is_published', true);
    if (updateError) throw updateError;
    uploaded++;
    console.log(`Uploaded and verified: ${entry.recipeName}`);
  }
  console.log(`Finished. Uploaded and verified: ${uploaded}; skipped: ${skipped}. Review remaining candidates separately.`);
}

if (has('--discover')) await discover();
else if (has('--apply')) await applyManifest();
else {
  console.log('Choose --discover [--limit N] or --apply <manifest.json>. See docs/recipe-image-ingestion.md.');
}
