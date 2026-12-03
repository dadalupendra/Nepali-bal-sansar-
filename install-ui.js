/* Floating Install App control for Android, iOS and desktop PWA.
 * Native installation is available only if the browser offers beforeinstallprompt.
 * iOS / unsupported browsers receive platform-specific manual steps.
 */
(() => {
  'use strict';

  let pendingPrompt = null;
  const ua = navigator.userAgent || '';
  const appleMobile = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const windows = /Windows/.test(ua);
  const edge = /Edg\//.test(ua);
  const standalone = () => (window.matchMedia?.('(display-mode: standalone)').matches ||
    navigator.standalone === true);
  const getLanguage = () => {
    const current = document.querySelector('#language-select, #ui-language, #world-language, #life-lang');
    if (current) return current.value === 'en' ? 'en' : 'ne';
    try { return localStorage.getItem('bal-sansar-language') === 'en' ? 'en' : 'ne'; }
    catch { return 'ne'; }
  };
  const t = (ne, en) => getLanguage() === 'en' ? en : ne;

  let button, dialog, title, description, steps, action, close;
  let opened = false;
  const deviceInstructions = () => {
    if (appleMobile) return {
      ne: 'iPhone/iPad: Safari मा यो वेबसाइट खोल्नुहोस् → Share (□↑) → Add to Home Screen → Add।',
      en: 'iPhone/iPad: Open this website in Safari → Share (□↑) → Add to Home Screen → Add.'
    };
    if (android) return {
      ne: 'Android: Chrome मा वेबसाइट खोल्नुहोस् → ⋮ मेनु → Install app वा Add to Home screen।',
      en: 'Android: Open the website in Chrome → ⋮ menu → Install app or Add to Home screen.'
    };
    if (windows && edge) return {
      ne: 'Windows Edge: ⋯ → Apps → Install this site as an app।',
      en: 'Windows Edge: ⋯ → Apps → Install this site as an app.'
    };
    if (windows) return {
      ne: 'Windows Chrome/Edge: Browser Menu (⋮/⋯) → Install app / Install this site as an app।',
      en: 'Windows Chrome/Edge: Browser menu (⋮/⋯) → Install app / Install this site as an app.'
    };
    return {
      ne: 'Browser को Menu मा Install App, Add to Home Screen वा Add to Dock विकल्प खोज्नुहोस्।',
      en: 'In your browser menu, look for Install App, Add to Home Screen or Add to Dock.'
    };
  };
  function setContents() {
    button.textContent = t('📲 एप इन्स्टल', '📲 Install App');
    button.setAttribute('aria-label',t('नेपाली बाल संसार इन्स्टल गर्ने', 'Install Nepali Bal Sansar'));
    title.textContent = t('📲 एप इन्स्टल गर्ने', '📲 Install Nepali Bal Sansar');
    close.setAttribute('aria-label',t('बन्द गर्ने', 'Close installation instructions'));
    close.textContent = '✕';
    if (standalone()) {
      description.textContent = t('यो उपकरणमा App पहिले नै इन्स्टल भएको छ।','This app is already installed on this device.');
      steps.textContent = '';
      action.hidden = true;
    } else if (pendingPrompt) {
      description.textContent = t('यो Browser ले App इन्स्टल गर्न अनुमति दिन्छ। तलको बटन थिच्नुहोस्।',
        'Your browser offers app installation. Use the button below.');
      steps.textContent = '';
      action.textContent = t('⬇️ अहिले इन्स्टल', '⬇️ Install Now');
      action.hidden = false;
    } else {
      description.textContent = t('तपाईंको उपकरणमा App राख्न यी चरणहरू पालना गर्नुहोस्:',
        'Follow these steps to add the app to your device:');
      const instruction = deviceInstructions();
      steps.textContent = t(instruction.ne,instruction.en);
      action.hidden = true;
    }
    if (standalone()) button.hidden = true;
  }
  function toggle(open) {
    opened = open;
    dialog.hidden = !open;
    button.setAttribute('aria-expanded',String(open));
    if (open) { setContents(); close.focus(); }
    else button.focus();
  }
  async function installNow() {
    if (!pendingPrompt) { setContents(); return; }
    const event = pendingPrompt;
    pendingPrompt = null;
    try {
      await event.prompt();
      const result = await event.userChoice;
      if (result?.outcome === 'accepted') {
        description.textContent = t('इन्स्टल प्रक्रिया सुरु भयो।', 'Installation started.');
        steps.textContent = '';
      } else {
        description.textContent = t('इन्स्टल रद्द भयो। फेरि Browser Menu प्रयोग गर्न सक्नुहुन्छ।',
          'Installation was dismissed. You can try again from the browser menu.');
        const instruction = deviceInstructions();
        steps.textContent = t(instruction.ne,instruction.en);
      }
      action.hidden = true;
    } catch {
      const instruction = deviceInstructions();
      description.textContent = t('यो Browser बाट सीधै इन्स्टल हुन सकेन।', 'Direct installation was not available.');
      steps.textContent = t(instruction.ne,instruction.en);
      action.hidden = true;
    }
  }
  function create() {
    if (document.getElementById('bal-install-dock')) return;
    const dock = document.createElement('aside');
    dock.id = 'bal-install-dock';
    dock.setAttribute('aria-label','App installation');

    button = document.createElement('button');
    button.id = 'bal-install-button';
    button.type = 'button';
    button.setAttribute('aria-controls','bal-install-dialog');
    button.setAttribute('aria-expanded','false');

    dialog = document.createElement('section');
    dialog.id = 'bal-install-dialog';
    dialog.setAttribute('role','region');
    dialog.setAttribute('aria-label','Installation instructions');
    dialog.hidden = true;

    const heading = document.createElement('div');
    heading.className = 'bal-install-heading';
    title = document.createElement('h2');
    close = document.createElement('button');
    close.type = 'button';
    close.className = 'bal-install-close';
    heading.append(title,close);

    description = document.createElement('p');
    description.className = 'bal-install-description';
    steps = document.createElement('p');
    steps.className = 'bal-install-steps';

    action = document.createElement('button');
    action.type = 'button';
    action.className = 'bal-install-action';

    dialog.append(heading,description,steps,action);
    dock.append(button,dialog);
    document.body.appendChild(dock);
    setContents();

    button.addEventListener('click',() => toggle(!opened));
    close.addEventListener('click',() => toggle(false));
    action.addEventListener('click',installNow);
    document.addEventListener('keydown',e => {
      if (opened && e.key === 'Escape') toggle(false);
    });
    document.addEventListener('pointerdown',e => {
      if (opened && !dock.contains(e.target)) {
        opened = false;
        dialog.hidden = true;
        button.setAttribute('aria-expanded','false');
      }
    });
    document.addEventListener('change',e => {
      if (e.target.matches?.('#language-select, #ui-language, #world-language, #life-lang')) setContents();
    });
    window.addEventListener('appinstalled',() => {
      pendingPrompt = null;
      dialog.hidden = true;
      button.hidden = true;
    });
    window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change',setContents);
  }
  window.addEventListener('beforeinstallprompt',e => {
    e.preventDefault();
    pendingPrompt = e;
    if (button) setContents();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',create,{once:true});
  else create();
})();
