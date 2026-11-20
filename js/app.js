(() => {
  window.appData=Store.load();
  const $=id=>document.getElementById(id);
  function switchView(id){
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));
    document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.view===id));
    if(id==="wordsView"||id==="masteredView")Words.render();
    if(id==="statsView")Statistics.render();
  }
  window.refreshAll=()=>{Words.render();Statistics.render();};
  document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>switchView(t.dataset.view)));
  $("answerForm").addEventListener("submit",Practice.submit);
  $("hintBtn").addEventListener("click",Practice.manualHint);
  $("showAnswerBtn").addEventListener("click",Practice.showAnswer);
  $("skipBtn").addEventListener("click",Practice.skip);
  $("nextBtn").addEventListener("click",Practice.nextWord);
  $("newSessionBtn").addEventListener("click",Practice.start);
  $("practiceFilter").addEventListener("change",Practice.start);
  $("addWordBtn").addEventListener("click",()=>Words.openForm(null));
  $("closeDialogBtn").addEventListener("click",()=>$("wordDialog").close());
  $("cancelDialogBtn").addEventListener("click",()=>$("wordDialog").close());
  $("wordForm").addEventListener("submit",Words.saveForm);
  $("wordsTable").addEventListener("click",Words.handleTableClick);
  $("masteredTable").addEventListener("click",Words.handleTableClick);
  ["wordSearch","wordCategoryFilter","wordStatusFilter"].forEach(id=>$(id).addEventListener(id==="wordSearch"?"input":"change",Words.render));
  $("masteredSearch").addEventListener("input",Words.renderMastered);
  $("exportBtn").addEventListener("click",()=>{
    const blob=new Blob([JSON.stringify(window.appData,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="english-spelling-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(url);
  });
  $("importFile").addEventListener("change",async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      const data=JSON.parse(await file.text());
      if(!data||!Array.isArray(data.words))throw new Error("Invalid backup format");
      if(confirm(`Import ${data.words.length} words? This will replace the current word library and progress.`)){
        window.appData={words:data.words,totals:data.totals||{correct:0,wrong:0,hints:0}};
        Store.save(window.appData);refreshAll();Practice.start();alert("Backup imported successfully.");
      }
    }catch(err){alert("Could not import this file. Please select a valid spelling practice JSON backup.");}
    e.target.value="";
  });
  $("resetProgressBtn").addEventListener("click",()=>{
    if(!confirm("Reset all practice progress? Mastered words will return to pending."))return;
    window.appData.words.forEach(w=>{w.status="pending";w.correctCount=0;w.wrongCount=0;w.hintCount=0;});
    window.appData.totals={correct:0,wrong:0,hints:0};Store.save(window.appData);refreshAll();Practice.start();
  });
  refreshAll();Practice.start();
})();
