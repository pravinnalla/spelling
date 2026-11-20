(() => {
  const KEY = "englishSpellingPractice.v1";
  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.words)) return parsed;
      }
    } catch (e) { console.warn("Could not read saved data", e); }
    const initial = {words: structuredClone(window.STARTER_WORDS), totals:{correct:0,wrong:0,hints:0}};
    save(initial);
    return initial;
  }
  function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }
  window.Store = {load,save,KEY};
})();
