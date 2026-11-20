(() => {
  const $=id=>document.getElementById(id);
  const categories=()=>[...new Set(window.appData.words.map(w=>w.category).filter(Boolean))].sort();
  function refreshFilters() {
    const opts=categories().map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
    $("wordCategoryFilter").innerHTML='<option value="all">All categories</option>'+opts;
    $("categoryOptions").innerHTML=categories().map(c=>`<option value="${esc(c)}"></option>`).join("");
  }
  function render() {
    refreshFilters();
    const q=$("wordSearch").value.toLowerCase(), cat=$("wordCategoryFilter").value, status=$("wordStatusFilter").value;
    const rows=window.appData.words.filter(w=>(w.word+" "+w.phonetic+" "+w.category).toLowerCase().includes(q)&&(cat==="all"||w.category===cat)&&(status==="all"||w.status===status));
    $("wordsTable").innerHTML=rows.map(w=>`<tr><td><strong>${esc(w.word)}</strong></td><td lang="mr">${esc(w.phonetic)}</td><td>${esc(w.category||"")}</td><td>${esc(w.difficulty||"")}</td><td><span class="status ${w.status==="mastered"?"mastered":""}">${w.status==="mastered"?"Mastered":"Pending"}</span></td><td><div class="row-actions"><button class="small-action" data-edit="${w.id}">Edit</button><button class="small-action delete" data-delete="${w.id}">Delete</button></div></td></tr>`).join("") || '<tr><td colspan="6">No matching words found.</td></tr>';
    $("wordCount").textContent=`Showing ${rows.length} of ${window.appData.words.length} words.`;
    renderMastered();
  }
  function renderMastered() {
    const q=$("masteredSearch").value.toLowerCase();
    const rows=window.appData.words.filter(w=>w.status==="mastered"&&(w.word+" "+w.phonetic).toLowerCase().includes(q));
    $("masteredTable").innerHTML=rows.map(w=>`<tr><td><strong>${esc(w.word)}</strong></td><td lang="mr">${esc(w.phonetic)}</td><td>${w.correctCount||0}</td><td><button class="small-action" data-return="${w.id}">Return to practice</button></td></tr>`).join("")||'<tr><td colspan="4">No mastered words yet.</td></tr>';
  }
  function openForm(word) {
    $("wordForm").reset(); $("editId").value=word?word.id:"";
    $("dialogTitle").textContent=word?"Edit word":"Add a word";
    if(word){$("fieldWord").value=word.word;$("fieldPhonetic").value=word.phonetic;$("fieldCategory").value=word.category||"General vocabulary";$("fieldDifficulty").value=word.difficulty||"Intermediate";$("fieldRule").value=word.spellingRule||"";$("fieldExplanation").value=word.ruleExplanation||"";$("fieldHint").value=word.customHint||"";}
    $("wordDialog").showModal();
  }
  function saveForm(e) {
    e.preventDefault();
    const id=$("editId").value;
    const item={word:$("fieldWord").value.trim(),phonetic:$("fieldPhonetic").value.trim(),category:$("fieldCategory").value.trim(),difficulty:$("fieldDifficulty").value,spellingRule:$("fieldRule").value.trim(),ruleExplanation:$("fieldExplanation").value.trim(),customHint:$("fieldHint").value.trim()};
    if(!item.word||!item.phonetic||!item.category)return;
    if(id){const old=window.appData.words.find(w=>w.id===id);Object.assign(old,item);}
    else window.appData.words.push({id:"w"+Date.now().toString(36),...item,status:"pending",correctCount:0,wrongCount:0,hintCount:0});
    Store.save(window.appData);$("wordDialog").close();window.refreshAll();
  }
  function handleTableClick(e) {
    const edit=e.target.dataset.edit, del=e.target.dataset.delete, ret=e.target.dataset.return;
    if(edit){const w=window.appData.words.find(x=>x.id===edit);openForm(w);}
    if(del){const w=window.appData.words.find(x=>x.id===del);if(w&&confirm(`Delete "${w.word}" from your word library? This cannot be undone unless you have a backup.`)){window.appData.words=window.appData.words.filter(x=>x.id!==del);Store.save(window.appData);window.refreshAll();}}
    if(ret){const w=window.appData.words.find(x=>x.id===ret);if(w){w.status="pending";Store.save(window.appData);window.refreshAll();}}
  }
  function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  window.Words={render,renderMastered,openForm,saveForm,handleTableClick};
})();
