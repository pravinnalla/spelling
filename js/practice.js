(() => {
  const state = {queue:[],index:0,current:null,attempts:0,answered:false,advanceTimer:null};
  const $ = id => document.getElementById(id);
  const shuffle = arr => [...arr].sort(() => Math.random() - .5);

  function candidates(filter) {
    const words = window.appData.words.filter(w => !window.sessionMastered.has(w.word));
    if (filter === "mistakes") return words.filter(w => window.sessionMissed.has(w.word));
    return words;
  }

  function start() {
    if (state.advanceTimer) clearTimeout(state.advanceTimer);
    state.advanceTimer = null;
    state.queue = shuffle(candidates($("practiceFilter").value));
    state.index = 0;
    state.current = null; state.attempts = 0; state.answered = false;
    next();
  }

  function next() {
    if (state.index >= state.queue.length) {
      state.current = null;
      $("phoneticPrompt").textContent = "सत्र पूर्ण";
      $("promptHelp").textContent = "This practice session is complete.";
      $("questionNumber").textContent = "Completed";
      $("answerInput").disabled = true; $("submitBtn").disabled = true;
      $("hintBtn").disabled = true; $("skipBtn").disabled = true; $("nextBtn").disabled = true; $("showAnswerBtn").disabled = true;
      $("feedback").className = "feedback good";
      $("feedback").textContent = "You have completed this practice set.";
      $("hintPanel").hidden = true;
      window.refreshAll();
      return;
    }
    state.current = state.queue[state.index];
    state.attempts = 0; state.answered = false;
    $("questionNumber").textContent = `Question ${state.index + 1} of ${state.queue.length}`;
    $("phoneticPrompt").textContent = state.current.phonetic || "";
    $("promptHelp").textContent = "";
    $("answerInput").value = ""; $("answerInput").disabled = false;
    $("submitBtn").disabled = false;
    $("hintBtn").disabled = !String(state.current.customHint || "").trim();
    $("skipBtn").disabled = false; $("showAnswerBtn").disabled = false; $("nextBtn").disabled = true;
    $("feedback").textContent = ""; $("feedback").className = "feedback";
    $("hintPanel").hidden = true; $("hintPanel").innerHTML = "";
    $("answerInput").focus(); updateCounters();
  }

  function submit(event) {
    event.preventDefault();
    if (!state.current || state.answered) return;
    const answer = $("answerInput").value.trim().replace(/\s+/g," ").toLocaleLowerCase();
    if (!answer) { $("feedback").className="feedback neutral"; $("feedback").textContent="Please enter a spelling."; return; }
    const expected = state.current.word.trim().replace(/\s+/g," ").toLocaleLowerCase();

    if (answer === expected) {
      state.answered = true;
      window.sessionMastered.add(state.current.word);
      $("feedback").className = "feedback good";
      $("feedback").textContent = "Correct! The word has been moved to Mastered words for this session.";
      $("answerInput").disabled = true; $("submitBtn").disabled = true;
      $("hintBtn").disabled = true; $("skipBtn").disabled = true;
      $("hintPanel").hidden = true;
      window.refreshAll();
      state.advanceTimer = setTimeout(() => {
        if (state.current && state.answered) { state.index++; next(); }
        state.advanceTimer = null;
      }, 1150);
    } else {
      state.attempts++;
      window.sessionMissed.set(state.current.word, (window.sessionMissed.get(state.current.word) || 0) + 1);
      $("feedback").className = "feedback bad";
      $("feedback").textContent = "Not quite. Try again.";
      if (state.attempts === 1 && String(state.current.customHint || "").trim()) showHint(true);
      else if (state.attempts >= 3) {
        $("feedback").textContent = "The correct spelling is: " + state.current.word;
        $("feedback").className = "feedback neutral";
        state.answered = true;
        $("answerInput").disabled = true; $("submitBtn").disabled = true;
        $("hintBtn").disabled = true; $("skipBtn").disabled = true; $("nextBtn").disabled = false;
      }
      window.refreshAll();
    }
  }

  function showHint(automatic=false) {
    if (!state.current || !String(state.current.customHint || "").trim()) return;
    const panel=$("hintPanel"); panel.hidden=false;
    panel.textContent = state.current.customHint || "No hint is available for this word.";
    if (!automatic) window.refreshAll();
  }

  function manualHint() {
    if (!state.current || state.answered || !String(state.current.customHint || "").trim()) return;
    showHint(false);
  }

  function showAnswer() {
    if (!state.current || state.answered) return;
    $("feedback").className="feedback neutral";
    $("feedback").textContent="Correct spelling: " + state.current.word;
    state.answered=true;
    $("answerInput").disabled=true; $("submitBtn").disabled=true; $("hintBtn").disabled=true; $("skipBtn").disabled=true; $("nextBtn").disabled=false;
  }

  function skip() { if (!state.current) return; state.index++; next(); }
  function nextWord() { if (!state.current) return; state.index++; next(); }
  function newSession() {
    if (state.advanceTimer) clearTimeout(state.advanceTimer);
    state.advanceTimer = null;
    $("practiceFilter").value = "all";
    window.sessionMastered.clear();
    window.sessionMissed.clear();
    start();
    window.refreshAll();
  }


  window.Practice = {start,newSession,submit,manualHint,showAnswer,skip,nextWord};
})();