(() => {
  const state = {queue:[],index:0,current:null,correct:0,wrong:0,hints:0,attempts:0,hintStage:0,answered:false};
  const $ = id => document.getElementById(id);
  const shuffle = arr => [...arr].sort(() => Math.random() - .5);
  function candidates(filter) {
    const words = window.appData.words.filter(w => w.status !== "mastered");
    if (filter === "difficult") return words.filter(w => w.difficulty === "Advanced");
    if (filter === "mistakes") return words.filter(w => (w.wrongCount || 0) > 0);
    return words;
  }
  function start() {
    const filter = $("practiceFilter").value;
    state.queue = shuffle(candidates(filter));
    state.index = 0; state.correct = 0; state.wrong = 0; state.hints = 0;
    state.current = null; state.attempts = 0; state.hintStage = 0; state.answered = false;
    updateCounters();
    next();
  }
  function next() {
    if (state.index >= state.queue.length) {
      state.current = null;
      $("phoneticPrompt").textContent = "सत्र पूर्ण";
      $("categoryText").textContent = "This practice session is complete.";
      $("questionNumber").textContent = "Completed";
      $("difficultyBadge").textContent = "Well done";
      $("answerInput").disabled = true; $("submitBtn").disabled = true;
      $("hintBtn").disabled = true; $("skipBtn").disabled = true; $("nextBtn").disabled = true; $("showAnswerBtn").disabled = true;
      $("feedback").className = "feedback good";
      $("feedback").textContent = `Session complete. Correct: ${state.correct}, incorrect: ${state.wrong}.`;
      $("hintPanel").hidden = true;
      updateCounters();
      return;
    }
    state.current = state.queue[state.index];
    state.attempts = 0; state.hintStage = 0; state.answered = false;
    $("questionNumber").textContent = `Question ${state.index + 1} of ${state.queue.length}`;
    $("difficultyBadge").textContent = state.current.difficulty || "Mixed";
    $("phoneticPrompt").textContent = state.current.phonetic;
    $("categoryText").textContent = state.current.category || "";
    $("answerInput").value = ""; $("answerInput").disabled = false;
    $("submitBtn").disabled = false; $("hintBtn").disabled = false;
    $("skipBtn").disabled = false; $("showAnswerBtn").disabled = false;
    $("feedback").textContent = ""; $("feedback").className = "feedback";
    $("hintPanel").hidden = true; $("hintPanel").innerHTML = "";
    $("answerInput").focus();
    updateCounters();
  }
  function updateCounters() {
    $("sessionCorrect").textContent = state.correct;
    $("sessionWrong").textContent = state.wrong;
    $("sessionRemaining").textContent = Math.max(0,state.queue.length-state.index);
    $("sessionHints").textContent = state.hints;
  }
  function submit(event) {
    event.preventDefault();
    if (!state.current || state.answered) return;
    const answer = $("answerInput").value.trim().replace(/\s+/g," ").toLocaleLowerCase();
    if (!answer) { $("feedback").className="feedback neutral"; $("feedback").textContent="Please enter a spelling."; return; }
    const expected = state.current.word.trim().replace(/\s+/g," ").toLocaleLowerCase();
    if (answer === expected) {
      state.answered = true; state.correct++;
      state.current.correctCount = (state.current.correctCount || 0) + 1;
      state.current.status = "mastered";
      window.appData.totals.correct++;
      $("feedback").className = "feedback good";
      $("feedback").textContent = "Correct! The word has been moved to Mastered words.";
      $("answerInput").disabled = true; $("submitBtn").disabled = true;
      $("hintBtn").disabled = true; $("skipBtn").disabled = true;
      $("hintPanel").hidden = true;
      Store.save(window.appData); updateCounters(); window.refreshAll();
      setTimeout(() => { if (state.current && state.answered) { state.index++; next(); } }, 1150);
    } else {
      state.attempts++; state.wrong++;
      state.current.wrongCount = (state.current.wrongCount || 0) + 1;
      window.appData.totals.wrong++;
      $("feedback").className = "feedback bad";
      $("feedback").textContent = "Not quite. Try again.";
      if (state.attempts === 1) showRuleHint();
      else if (state.attempts === 2) showCustomHint();
      else {
        $("feedback").textContent = "The correct spelling is: " + state.current.word;
        $("feedback").className = "feedback neutral";
        state.answered = true;
        $("answerInput").disabled = true; $("submitBtn").disabled = true;
        $("hintBtn").disabled = true; $("skipBtn").disabled = true; $("nextBtn").disabled = false;
      }
      Store.save(window.appData); updateCounters(); window.refreshAll();
    }
  }
  function addHintUse() {
    state.hints++; state.current.hintCount = (state.current.hintCount || 0) + 1;
    window.appData.totals.hints++;
    Store.save(window.appData); updateCounters();
  }
  function showRuleHint() {
    if (!state.current) return;
    const w=state.current; addHintUse();
    const panel=$("hintPanel"); panel.hidden=false;
    if (w.spellingRule || w.ruleExplanation) {
      panel.innerHTML = `<p><strong>Spelling rule: ${escapeHtml(w.spellingRule || "Note")}</strong></p><p>${escapeHtml(w.ruleExplanation || "")}</p>`;
    } else {
      panel.innerHTML = `<p><strong>No specific spelling rule has been assigned to this word.</strong></p>`;
    }
  }
  function showCustomHint() {
    if (!state.current) return;
    const w=state.current; addHintUse();
    const panel=$("hintPanel"); panel.hidden=false;
    panel.innerHTML = w.customHint ? `<p><strong>Word hint:</strong> ${escapeHtml(w.customHint)}</p>` : `<p>No additional custom hint is available for this word.</p>`;
  }
  function manualHint() {
    if (!state.current || state.answered) return;
    if (state.hintStage === 0) { showRuleHint(); state.hintStage=1; }
    else if (state.hintStage === 1) { showCustomHint(); state.hintStage=2; }
    else { $("hintPanel").hidden=false; $("hintPanel").innerHTML="<p>You have seen the available hints. Try spelling the word now.</p>"; }
  }
  function showAnswer() {
    if (!state.current || state.answered) return;
    $("feedback").className="feedback neutral";
    $("feedback").textContent="Correct spelling: " + state.current.word;
    state.answered=true;
    $("answerInput").disabled=true; $("submitBtn").disabled=true; $("hintBtn").disabled=true; $("skipBtn").disabled=true; $("nextBtn").disabled=false;
  }
  function skip() {
    if (!state.current) return;
    state.index++; next();
  }
  function nextWord() {
    if (!state.current) return;
    state.index++; next();
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  window.Practice = {start,submit,manualHint,showAnswer,skip,nextWord};
})();
