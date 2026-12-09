/* Smart Scan: optional local AI helper (WebLLM, free open-source model, WebGPU only).
   - Nothing loads until the user presses the AI button. No API key, no account, no paid service.
   - Model weights come from Hugging Face (open-source Qwen2.5, Apache-2.0) the first time only; the browser caches them.
   - AI output is always labelled as an unchecked suggestion. It never sets a question to "solved".
   Pure helpers are testable in Node; load/ask need a WebGPU browser. */
(function(root){
'use strict';

const MODELS = [
  { id: 'Qwen2.5-0.5B-Instruct-q4f32_1-MLC', label: 'Qwen2.5 0.5B', sizeMB: 290, wasm: './assets/webllm/Qwen2-0.5B-Instruct-q4f32_1_cs1k-webgpu.wasm', needsF16: false },
  { id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', label: 'Qwen2.5 1.5B', sizeMB: 880, wasm: './assets/webllm/Qwen2-1.5B-Instruct-q4f16_1_cs1k-webgpu.wasm', needsF16: true }
];
const LANG_NAMES = { ne: 'Nepali (नेपाली)', en: 'English', hi: 'Hindi (हिन्दी)', ja: 'Japanese (日本語)', ko: 'Korean (한국어)', zh: 'Simplified Chinese (简体中文)' };
const MAX_TOKENS = 450;

/* Chat messages for one question. The reply must end with a line "FINAL: <answer>". */
function buildMessages(question, lang){
  const name = LANG_NAMES[lang] || LANG_NAMES.en;
  const system = [
    'You are a patient tutor for school children (grades 1 to 8).',
    'Write your whole reply in ' + name + '. Use short, simple sentences.',
    'Solve step by step. Check each arithmetic step carefully.',
    'If the question is unclear or information is missing, say so. Do not guess.',
    'For multiple-choice questions, explain why the correct option is right and why the others are wrong.',
    'The last line must be exactly: FINAL: <answer>'
  ].join(' ');
  return [
    { role: 'system', content: system },
    { role: 'user', content: String(question || '').slice(0, 1200) }
  ];
}

/* Split a reply into the explanation and the FINAL answer (null if missing). */
function parseReply(text){
  const s = String(text || '').trim();
  const m = /(?:^|\n)\s*(?:FINAL|Final answer|उत्तर|अन्तिम उत्तर)\s*[:：]\s*(.+?)\s*$/i.exec(s);
  if (!m) return { body: s, answer: null };
  return { body: s.slice(0, m.index).trim() || s, answer: m[1].trim().slice(0, 200) };
}

/* Decide whether this device can run the model. Takes the navigator object (injectable for tests). */
async function capability(nav){
  if (!nav || !nav.gpu) return { ok: false, reason: 'no-webgpu', f16: false };
  let adapter = null;
  try { adapter = await nav.gpu.requestAdapter(); } catch (e){ adapter = null; }
  if (!adapter) return { ok: false, reason: 'no-adapter', f16: false };
  const f16 = Boolean(adapter.features && adapter.features.has && adapter.features.has('shader-f16'));
  return { ok: true, reason: null, f16 };
}

/* Models this device may use. The 1.5B model needs shader-f16. */
function modelsFor(cap){
  return MODELS.map(m => Object.assign({}, m, { available: Boolean(cap && cap.ok) && (!m.needsF16 || Boolean(cap.f16)) }));
}

let webllmPromise = null;
function loadLibrary(){
  if (!webllmPromise){
    webllmPromise = import('./assets/webllm/web-llm.js').catch(e => { webllmPromise = null; throw e; });
  }
  return webllmPromise;
}
function appConfigFor(lib, model){
  const rec = lib.prebuiltAppConfig.model_list.find(m => m.model_id === model.id);
  if (!rec) throw new Error('model not in list');
  /* Use the copy of the WebGPU library shipped with this site, not a GitHub download. */
  return { model_list: [Object.assign({}, rec, { model_lib: new URL(model.wasm, location.href).href })] };
}

/* True when the model weights are already in the browser cache (best effort). */
async function isCached(model){
  try {
    const lib = await loadLibrary();
    return Boolean(await lib.hasModelInCache(model.id, appConfigFor(lib, model)));
  } catch (e){ return false; }
}

/* Download (if needed) and start the model. onProgress({progress, text}). Returns an engine. */
async function load(model, onProgress){
  const lib = await loadLibrary();
  return lib.CreateMLCEngine(model.id, {
    appConfig: appConfigFor(lib, model),
    initProgressCallback: p => { if (onProgress) onProgress({ progress: p.progress || 0, text: p.text || '' }); }
  });
}

/* Ask one question. Returns { body, answer, raw }. */
async function ask(engine, question, lang){
  const r = await engine.chat.completions.create({ messages: buildMessages(question, lang), temperature: 0, max_tokens: MAX_TOKENS });
  const raw = (r && r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || '';
  return Object.assign({ raw }, parseReply(raw));
}

async function unload(engine){
  if (engine && engine.unload) { try { await engine.unload(); } catch (e){ /* ignore */ } }
}

const api = { MODELS, LANG_NAMES, MAX_TOKENS, buildMessages, parseReply, capability, modelsFor, isCached, load, ask, unload };
root.BalSmartAi = api;
if (typeof module !== 'undefined' && module.exports) module.exports = { MODELS, LANG_NAMES, buildMessages, parseReply, capability, modelsFor };
})(typeof window !== 'undefined' ? window : globalThis);
