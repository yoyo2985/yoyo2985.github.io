(() => {
  if (window.__yoyoPreferencesReady) return;
  window.__yoyoPreferencesReady = true;

  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  const titles = {
    '/': ['钟子悠 Ziyou Zhong · 学术主页', 'Ziyou Zhong · Academic Homepage'],
    '/research': ['科研与工程项目 · 钟子悠', 'Research & Projects · Ziyou Zhong'],
    '/about': ['个人简介与研究理念 · 钟子悠', 'About · Ziyou Zhong'],
    '/resume': ['学术简历 · 钟子悠', 'Curriculum Vitae · Ziyou Zhong'],
    '/assistant': ['研究导览 · 钟子悠', 'Research Guide · Ziyou Zhong'],
    '/projects/exoskeleton-multimodal': ['外骨骼多模态感知与决策 · 钟子悠', 'Exoskeleton Multimodal Perception · Ziyou Zhong'],
    '/projects/lung-cancer-lm-prediction': ['肺癌脑膜转移 MRI 研究 · 钟子悠', 'Leptomeningeal Metastasis MRI · Ziyou Zhong'],
    '/projects/lstm-aero-engine-rul': ['航空发动机剩余寿命预测 · 钟子悠', 'Aero-Engine RUL Prediction · Ziyou Zhong'],
    '/projects/3d-printing-ml': ['3D 打印质量与参数优化 · 钟子悠', '3D Printing ML · Ziyou Zhong'],
    '/projects/gearbox-design': ['减速箱系统设计 · 钟子悠', 'Gearbox System Design · Ziyou Zhong'],
    '/projects/shuweibei-mathmodel': ['数维杯数学建模 · 钟子悠', 'Mathematical Modeling · Ziyou Zhong'],
    '/projects/smart-veggie-packaging': ['叶菜洁净包装一体机 · 钟子悠', 'Smart Veggie Packaging · Ziyou Zhong'],
    '/projects/electronic-circuit': ['FPGA 语音机器人闭环控制 · 钟子悠', 'FPGA Voice Robot · Ziyou Zhong'],
    '/projects/smed-workbench': ['机床 SMED 与排产仿真 · 钟子悠', 'SMED & FMS Workbench · Ziyou Zhong'],
    '/projects/turning-geometry': ['刀具几何实验室 · 钟子悠', 'Cutting Geometry Lab · Ziyou Zhong']
  };

  const themeLabels = {
    zh: { system: '跟随系统', light: '浅色', dark: '深色' },
    en: { system: 'System', light: 'Light', dark: 'Dark' }
  };

  const syncControls = () => {
    const language = document.documentElement.dataset.language === 'en' ? 'en' : 'zh';
    const theme = document.documentElement.dataset.themeMode || 'light';
    document.querySelectorAll('[data-theme-label]').forEach((el) => {
      el.textContent = themeLabels[language][theme] || themeLabels[language].light;
    });
    document.querySelectorAll('[data-language-label]').forEach((el) => {
      el.textContent = language === 'en' ? 'EN' : '中文';
    });
    document.querySelectorAll('[data-theme-option]').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.themeOption === theme));
    });
    document.querySelectorAll('[data-language-option]').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.languageOption === language));
    });
    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', language === 'en' ? 'Switch to Chinese' : 'Switch to English');
    });
  };

  const setTheme = (mode) => {
    const safeMode = ['system', 'light', 'dark'].includes(mode) ? mode : 'light';
    const resolved = safeMode === 'system' ? (systemTheme.matches ? 'dark' : 'light') : safeMode;
    document.documentElement.dataset.themeMode = safeMode;
    document.documentElement.dataset.theme = resolved;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#090b10' : '#ffffff');
    syncControls();
  };

  // Compatibility wrapper for legacy project detail pages using <span class="en">
  const prepareLegacyBilingual = (root) => {
    root.querySelectorAll('.en').forEach((english) => {
      if (english.dataset.languageReady === 'true') return;
      english.dataset.languageReady = 'true';
      const parent = english.parentElement;
      if (!parent) return;
      Array.from(parent.childNodes).forEach((node) => {
        if (node === english || node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return;
        if (parent.querySelector('.lang-zh')) return;
        const span = document.createElement('span');
        span.className = 'auto-zh';
        span.textContent = node.textContent;
        node.replaceWith(span);
      });
    });
  };

  const setLanguage = (language) => {
    const safeLanguage = language === 'en' ? 'en' : 'zh';
    document.documentElement.dataset.language = safeLanguage;
    document.documentElement.lang = safeLanguage === 'en' ? 'en' : 'zh-CN';
    if (document.body) {
      prepareLegacyBilingual(document.body);
    }
    const route = window.location.pathname.replace(/\/$/, '') || '/';
    if (titles[route]) {
      document.title = titles[route][safeLanguage === 'en' ? 1 : 0];
    }
    syncControls();
  };

  const closeAllMenus = () => {
    document.querySelectorAll('[data-pref-menu].is-open').forEach((item) => {
      item.classList.remove('is-open');
      item.querySelector('.pref-trigger')?.setAttribute('aria-expanded', 'false');
      const popover = item.querySelector('.pref-popover');
      if (popover) popover.hidden = true;
    });
  };

  const bind = () => {
    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get('lang');
    if (queryLang === 'en' || queryLang === 'zh') {
      localStorage.setItem('yoyo-language', queryLang);
    }

    document.querySelectorAll('[data-pref-menu] > .pref-trigger').forEach((trigger) => {
      if (trigger.dataset.bound === 'true') return;
      trigger.dataset.bound = 'true';
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const current = trigger.closest('[data-pref-menu]');
        const willOpen = !current?.classList.contains('is-open');
        closeAllMenus();
        if (willOpen) {
          current?.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
          const popover = current?.querySelector('.pref-popover');
          if (popover) popover.hidden = false;
        }
      });
    });

    document.querySelectorAll('[data-theme-option]').forEach((button) => {
      if (button.dataset.bound === 'true') return;
      button.dataset.bound = 'true';
      button.addEventListener('click', () => {
        localStorage.setItem('yoyo-theme', button.dataset.themeOption);
        setTheme(button.dataset.themeOption);
        closeAllMenus();
      });
    });

    document.querySelectorAll('[data-language-option]').forEach((button) => {
      if (button.dataset.bound === 'true') return;
      button.dataset.bound = 'true';
      button.addEventListener('click', () => {
        localStorage.setItem('yoyo-language', button.dataset.languageOption);
        setLanguage(button.dataset.languageOption);
        closeAllMenus();
      });
    });

    document.querySelectorAll('[data-lang-toggle]').forEach((button) => {
      if (button.dataset.bound === 'true') return;
      button.dataset.bound = 'true';
      button.addEventListener('click', () => {
        const next = document.documentElement.dataset.language === 'en' ? 'zh' : 'en';
        localStorage.setItem('yoyo-language', next);
        setLanguage(next);
      });
    });

    document.querySelectorAll('[data-copy-email]').forEach((button) => {
      if (button.dataset.bound === 'true') return;
      button.dataset.bound = 'true';
      button.addEventListener('click', async () => {
        const email = button.dataset.copyEmail || '2452985@tongji.edu.cn';
        try {
          await navigator.clipboard.writeText(email);
          button.classList.add('is-copied');
          setTimeout(() => button.classList.remove('is-copied'), 2000);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      });
    });

    setTheme(localStorage.getItem('yoyo-theme') || 'light');
    setLanguage(localStorage.getItem('yoyo-language') || 'zh');
  };

  document.addEventListener('click', closeAllMenus);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllMenus();
  });

  systemTheme.addEventListener('change', () => {
    if ((localStorage.getItem('yoyo-theme') || 'light') === 'system') setTheme('system');
  });

  document.addEventListener('astro:page-load', bind);
  document.addEventListener('site:content-change', () => {
    setLanguage(localStorage.getItem('yoyo-language') || 'zh');
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
