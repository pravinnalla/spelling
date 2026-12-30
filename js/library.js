(() => {
  const $ = id => document.getElementById(id);
  function renderMastered() {
    const query = $("masteredSearch").value.trim().toLocaleLowerCase();
    const rows = window.appData.words.filter(word =>
      window.sessionMastered.has(word.word) &&
      (`${word.word} ${word.phonetic}`).toLocaleLowerCase().includes(query)
    );
    $("masteredTable").innerHTML = rows.map(word => `
      <tr><td><strong>${escapeHtml(word.word)}</strong></td>
      <td lang="mr">${escapeHtml(word.phonetic)}</td><td>Correct</td></tr>
    `).join("") || '<tr><td colspan="3">No mastered words yet in this session.</td></tr>';
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  window.Library = {renderMastered};
})();