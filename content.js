(() => {
  // Website settings shared with the popup.
  const DEFAULTS = {
    comfortMode: false,
    reduceMotion: false,
    saturation: 100,
    brightness: 100,
    fontSize: 100,
    reduceClutter: false
  };
  // CSS rules activated by the motion and clutter switches.
  const css = `
    html.sf-motion, html.sf-motion * , html.sf-motion *::before, html.sf-motion *::after {
      animation: none !important;
      animation-play-state: paused !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
    html.sf-motion { scroll-behavior: auto !important; }
    html.sf-clutter :is(
      [class*="newsletter-popup" i], [id*="newsletter-popup" i],
      [class*="newsletter-modal" i], [id*="newsletter-modal" i],
      [class*="subscribe-popup" i], [id*="subscribe-popup" i],
      [class*="email-signup-modal" i], [class*="promo-popup" i],
      [class*="promotional-popup" i], [class*="floating-ad" i],
      [id*="floating-ad" i], [class*="sticky-ad" i],
      [id*="sticky-ad" i], [class*="ad-banner" i],
      [id*="ad-banner" i], [class*="advertisement" i],
      [id*="advertisement" i], [data-testid="ad"],
      [aria-label="Advertisement" i],
      [class*="chat-widget" i], [id*="chat-widget" i],
      [class*="chat-launcher" i], [id*="chat-launcher" i],
      [class*="intercom-launcher" i], [id*="intercom-launcher" i],
      [class*="cookie-banner" i], [id*="cookie-banner" i],
      [class*="cookie-consent-banner" i]
    ) { display: none !important; }
  `;
  const style = document.createElement('style');
  style.id = 'sf-extension-style';
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  const root = document.documentElement;
  const baseFont = parseFloat(getComputedStyle(root).fontSize) || 16;
  const originalFilter = root.style.getPropertyValue('filter');
  const originalFont = root.style.getPropertyValue('font-size');
  const pausedVideos = new Set();
  const pausedAnimations = new Set();
  const pausedSVGs = new Set();
  let settings = {...DEFAULTS};

  // Pause active videos and animations when reduced motion is enabled.
  function reduceActiveMotion() {
    if (!settings.reduceMotion) return;
    document.querySelectorAll('video').forEach(video => {
      if (!video.paused) {
        pausedVideos.add(video);
        video.pause();
      }
    });
    // Also catch Web Animations API animations, not only CSS animations.
    if (document.getAnimations) {
      document.getAnimations({subtree:true}).forEach(animation => {
        if (animation.playState === 'running') {
          try { animation.pause(); pausedAnimations.add(animation); } catch (_) {}
        }
      });
    }
    document.querySelectorAll('svg').forEach(svg => {
      if (typeof svg.pauseAnimations === 'function' && !pausedSVGs.has(svg)) {
        try { svg.pauseAnimations(); pausedSVGs.add(svg); } catch (_) {}
      }
    });
  }

  // Resume only animations we paused; never autoplay videos.
  function restoreMotion() {
    // Do not auto-play videos: users may not want playback to resume.
    pausedVideos.clear();
    pausedAnimations.forEach(animation => {
      try { if (animation.playState === 'paused') animation.play(); } catch (_) {}
    });
    pausedAnimations.clear();
    pausedSVGs.forEach(svg => {
      try { svg.unpauseAnimations(); } catch (_) {}
    });
    pausedSVGs.clear();
  }

  // Apply all website appearance settings.
  function apply(s) {
    const wasReducingMotion = root.classList.contains('sf-motion');
    root.classList.toggle('sf-motion', !!s.reduceMotion);
    root.classList.toggle('sf-clutter', !!s.reduceClutter);

    const sat = Math.max(0, Math.min(150, Number(s.saturation ?? 100)));
    const bright = Math.max(50, Math.min(150, Number(s.brightness ?? 100)));
    if (sat === 100 && bright === 100) {
      if (originalFilter) root.style.setProperty('filter', originalFilter);
      else root.style.removeProperty('filter');
    } else root.style.setProperty('filter', `saturate(${sat}%) brightness(${bright}%)`);

    const font = Math.max(80, Math.min(160, Number(s.fontSize ?? 100)));
    if (font === 100) {
      if (originalFont) root.style.setProperty('font-size', originalFont);
      else root.style.removeProperty('font-size');
    } else root.style.setProperty('font-size', `${baseFont * font / 100}px`);

    if (s.reduceMotion) reduceActiveMotion();
    else if (wasReducingMotion) restoreMotion();
  }

  // Load saved preferences and listen for changes from the popup.
  chrome.storage.local.get(DEFAULTS, values => {
    settings = {...DEFAULTS, ...values};
    apply(settings);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const [key, change] of Object.entries(changes)) {
      if (key in DEFAULTS) settings[key] = change.newValue === undefined ? DEFAULTS[key] : change.newValue;
    }
    apply(settings);
  });
  document.addEventListener('play', event => {
    if (settings.reduceMotion && event.target instanceof HTMLVideoElement) {
      pausedVideos.add(event.target);
      event.target.pause();
    }
  }, true);
  // Dynamic pages frequently add new videos/animations after the initial load.
  const observer = new MutationObserver(records => {
    if (!settings.reduceMotion) return;
    if (records.some(record => record.addedNodes.length > 0)) reduceActiveMotion();
  });
  observer.observe(document.documentElement, {childList:true, subtree:true});
})();
