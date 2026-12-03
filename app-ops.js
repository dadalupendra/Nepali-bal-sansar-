/* Child-safe local app operations: backup, feedback export, offline status and diagnostics.
   No network telemetry, user accounts or background upload. */
(() => {
  'use strict';
  const PROGRESS_KEY = 'bal-sansar-progress';
  const UNLOCKED_KEY = 'nepali-bal-unlocked';
  const MISSIONS_KEY = 'nepali-bal-mission-wins';
  const LANG_KEY = 'bal-sansar-language';
  const ERROR_KEY = 'bal-sansar-error-summary';
  const MAX_BACKUP_SIZE = 100 * 1024;
  const bilingual = (ne, en) => {
    const control = document.getElementById('language-select');
    return control && control.value === 'en' ? en : ne;
  };
  const text = value => String(value).replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);
  const safeRead = (key, fallback) => {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (_) { return fallback; }
  };
  const nonnegative = value => Number.isSafeInteger(value) && value >= 0 && value <= 100000000 ? value : 0;
  const cleanIds = value => Array.isArray(value)
    ? [...new Set(value.filter(v => typeof v === 'string' && v.length <= 80).slice(0,500))]
    : [];
  function backupData() {
    const p = safeRead(PROGRESS_KEY, {});
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      progress: {
        stars: nonnegative(p.stars),
        played: nonnegative(p.played),
        lessons: cleanIds(p.lessons)
      },
      unlocked: cleanIds(safeRead(UNLOCKED_KEY, [])),
      missionWins: cleanIds(safeRead(MISSIONS_KEY, [])),
      language: localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ne'
    };
  }
  function saveFile(filename, data, mime) {
    const blob = new Blob([data], {type:mime});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function notify(ne, en) { alert(bilingual(ne, en)); }

  window.opsExport = () => {
    try {
      saveFile('nepali-bal-sansar-progress.json', JSON.stringify(backupData(), null, 2), 'application/json');
      notify('प्रगतिको फाइल यो उपकरणमा डाउनलोड भयो।', 'Progress file downloaded to this device.');
    } catch (_) {
      notify('फाइल डाउनलोड हुन सकेन।', 'Could not download the file.');
    }
  };
  window.opsImport = async input => {
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      if (file.size > MAX_BACKUP_SIZE) throw new Error('size');
      const data = JSON.parse(await file.text());
      if (!data || data.version !== 1 || !data.progress || !Array.isArray(data.progress.lessons) ||
          !Array.isArray(data.unlocked) || !Array.isArray(data.missionWins) ||
          typeof data.progress.stars !== 'number' || typeof data.progress.played !== 'number' ||
          data.progress.stars < 0 || data.progress.played < 0 ||
          !Number.isSafeInteger(data.progress.stars) || !Number.isSafeInteger(data.progress.played) ||
          data.progress.lessons.length > 500 || data.unlocked.length > 500 || data.missionWins.length > 500 ||
          ![...data.progress.lessons,...data.unlocked,...data.missionWins].every(v => typeof v === 'string' && v.length <= 80))
        throw new Error('format');
      if (!confirm(bilingual('यस उपकरणको हालको प्रगति ब्याकअपको प्रगतिले बदल्ने हो?',
        'Replace progress on this device with the backup?'))) return;
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        stars: nonnegative(data.progress.stars),
        played: nonnegative(data.progress.played),
        lessons: cleanIds(data.progress.lessons)
      }));
      localStorage.setItem(UNLOCKED_KEY, JSON.stringify(cleanIds(data.unlocked)));
      localStorage.setItem(MISSIONS_KEY, JSON.stringify(cleanIds(data.missionWins)));
      localStorage.setItem(LANG_KEY, data.language === 'en' ? 'en' : 'ne');
      location.reload();
    } catch (_) {
      notify('यो फाइल मान्य ब्याकअप होइन। १०० KB भन्दा सानो सही JSON छान्नुहोस्।',
        'Invalid backup. Choose a valid JSON backup under 100 KB.');
    } finally { input.value = ''; }
  };
  window.opsFeedback = () => {
    const field = document.getElementById('ops-feedback');
    const value = field && field.value.trim();
    if (!value) {
      notify('पहिले सुझाव लेख्नुहोस्।', 'Please write your feedback first.');
      return;
    }
    saveFile('nepali-bal-sansar-feedback.txt', value.slice(0,500) + '\n', 'text/plain;charset=utf-8');
    notify('सुझावको फाइल डाउनलोड भयो। यो आफैँ कसैलाई पठाइएको छैन।',
      'Feedback downloaded. It has NOT been sent to anyone.');
  };
  function errorSummary() {
    const data = safeRead(ERROR_KEY, {count:0,lastAt:null,lastType:null});
    return {
      count: nonnegative(data.count),
      lastAt: typeof data.lastAt === 'string' ? data.lastAt.slice(0,30) : null,
      lastType: ['script','promise'].includes(data.lastType) ? data.lastType : null
    };
  }
  function recordError(type) {
    try {
      const old = errorSummary();
      localStorage.setItem(ERROR_KEY, JSON.stringify({
        count: Math.min(old.count+1,100000000),
        lastAt: new Date().toISOString(),
        lastType: type
      }));
    } catch (_) {}
  }
  window.addEventListener('error', () => recordError('script'));
  window.addEventListener('unhandledrejection', () => recordError('promise'));
  window.opsClearErrors = () => {
    localStorage.removeItem(ERROR_KEY);
    const el = document.getElementById('ops-errors');
    if (el) el.textContent = bilingual('हाल कुनै त्रुटि रेकर्ड छैन।', 'No errors recorded.');
  };
  const oldParentOpen = window.parentOpen || parentOpen;
  window.parentOpen = function() {
    oldParentOpen();
    const answer = document.getElementById('parentanswer');
    const box = document.getElementById('parentbox');
    if (!answer || answer.value !== '17' || !box) return;
    const e = errorSummary();
    const info = e.count
      ? bilingual('यस उपकरणमा त्रुटि: ', 'Errors on this device: ') + e.count +
        (e.lastAt ? ' · ' + text(e.lastAt) : '')
      : bilingual('हाल कुनै त्रुटि रेकर्ड छैन।', 'No errors recorded.');
    box.insertAdjacentHTML('beforeend',
      '<section class="panel ops-panel"><h3>' +
        bilingual('📦 प्रगति ब्याकअप', '📦 Progress Backup') +
      '</h3><p>' +
        bilingual('बच्चाको प्रगति यही उपकरणमा रहन्छ। JSON फाइल डाउनलोड वा फिर्ता राख्न सक्नुहुन्छ।',
          'Progress stays on this device. Download or restore a JSON backup.') +
      '</p><div class="ops-actions"><button class="secondary" type="button" onclick="opsExport()">' +
        bilingual('⬇️ ब्याकअप डाउनलोड', '⬇️ Download Backup') +
      '</button><label class="ops-file-label" for="ops-restore">' +
        bilingual('⬆️ ब्याकअप फिर्ता', '⬆️ Restore Backup') +
      '</label><input id="ops-restore" class="ops-file-input" type="file" accept=".json,application/json" onchange="opsImport(this)"></div></section>' +
      '<section class="panel ops-panel"><h3>' +
        bilingual('💬 सुझाव र प्रतिक्रिया', '💬 Feedback') +
      '</h3><label for="ops-feedback">' +
        bilingual('एप सुधार गर्न सुझाव लेख्नुहोस् (व्यक्तिगत जानकारी नराख्नुहोस्):',
          'Suggest an improvement (do not include personal information):') +
      '</label><textarea id="ops-feedback" rows="3" maxlength="500"></textarea><p class="muted">' +
        bilingual('सुझाव फाइलमा मात्र डाउनलोड हुन्छ; आफैँ पठिँदैन।',
          'Feedback is saved to a file only; it is not submitted automatically.') +
      '</p><button class="secondary" type="button" onclick="opsFeedback()">' +
        bilingual('सुझाव डाउनलोड', 'Download Feedback') +
      '</button></section>' +
      '<section class="panel ops-panel"><h3>' +
        bilingual('🛠️ स्थानीय त्रुटि विवरण', '🛠️ Local Error Summary') +
      '</h3><p id="ops-errors" role="status">' + info +
      '</p><button class="secondary" type="button" onclick="opsClearErrors()">' +
        bilingual('त्रुटि विवरण हटाउने', 'Clear Error Summary') +
      '</button><p class="muted">' +
        bilingual('त्रुटिको संख्या र समय मात्रै यस उपकरणमा राखिन्छ। बाहिर पठाइँदैन।',
          'Only the error count and time are stored on this device. Nothing is uploaded.') +
      '</p></section>');
  };
  document.getElementById('language-select')?.addEventListener('change', () => {
    const answer = document.getElementById('parentanswer');
    if (answer?.value === '17' && document.getElementById('ops-restore')) window.parentOpen();
  });
  // A small status indicator helps families know whether offline learning is available.
  const footer = document.querySelector('footer');
  if (footer) {
    const status = document.createElement('p');
    status.id = 'ops-network';
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
    footer.appendChild(status);
    const refresh = () => {
      status.textContent = navigator.onLine === false
        ? bilingual('📴 अफलाइन — डाउनलोड भएका पाठहरू प्रयोग गर्न सकिन्छ।',
          '📴 Offline — cached lessons are available.')
        : bilingual('🟢 अनलाइन', '🟢 Online');
    };
    window.addEventListener('online',refresh);
    window.addEventListener('offline',refresh);
    document.getElementById('language-select')?.addEventListener('change',refresh);
    refresh();
  }
  const css = document.createElement('style');
  css.textContent = '.ops-panel{margin-top:20px}.ops-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.ops-file-label{display:inline-flex;align-items:center;font-weight:800;color:#24466f}.ops-file-input{max-width:250px;min-height:48px;font:inherit;color:#24466f}.ops-file-input:focus-visible{outline:3px solid #245ca1;border-radius:6px}.ops-panel textarea{display:block;width:100%;margin:9px 0;padding:12px;border:2px solid #9baec9;border-radius:12px;font:inherit;min-height:100px}.ops-panel button,.ops-panel label.secondary{min-height:48px}#ops-network{font-size:13px;margin:10px auto}';
  document.head.appendChild(css);
})();
