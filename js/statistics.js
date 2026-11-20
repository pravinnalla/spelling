(() => {
  function render(){
    const words=window.appData.words, totals=window.appData.totals||{correct:0,wrong:0,hints:0};
    const correct=totals.correct||0, wrong=totals.wrong||0, attempted=correct+wrong;
    document.getElementById("totalWords").textContent=words.length;
    document.getElementById("pendingWords").textContent=words.filter(w=>w.status!=="mastered").length;
    document.getElementById("masteredWords").textContent=words.filter(w=>w.status==="mastered").length;
    document.getElementById("accuracyRate").textContent=attempted?Math.round(correct/attempted*100)+"%":"0%";
    const difficult=words.filter(w=>w.status!=="mastered"&&(w.wrongCount||0)>0).sort((a,b)=>(b.wrongCount||0)-(a.wrongCount||0)).slice(0,8);
    document.getElementById("difficultWordsList").innerHTML=difficult.map(w=>`<div class="difficult-item"><span>${esc(w.word)}</span><strong>${w.wrongCount} incorrect attempt${w.wrongCount===1?"":"s"}</strong></div>`).join("")||'<p class="muted">No missed words recorded yet.</p>';
  }
  function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  window.Statistics={render};
})();
