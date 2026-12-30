(async () => {
  const $ = id => document.getElementById(id);
  const WORD_FIELDS = ["word", "phonetic", "customHint"];
  let databaseWarning = "";

  function normalizeWords(data) {
    const unique = new Map();
    (data.words || []).forEach(item => {
      const originalWord = String(item.word ?? "");
      const key = originalWord.trim().replace(/\s+/g, " ").toLocaleLowerCase();
      if (!key || unique.has(key)) return;
      const clean = {};
      WORD_FIELDS.forEach(field => clean[field] = item[field] ?? "");
      unique.set(key, clean);
    });
    return [...unique.values()];
  }

  try {
    const response = await fetch("data/words.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Database request failed: ${response.status}`);
    const data = await response.json();
    if (!data || !Array.isArray(data.words) || data.words.length === 0) throw new Error("Invalid or empty words.json format");
    window.appData = { words: normalizeWords(data) };
    if (window.appData.words.length < 100) throw new Error("Main database appears incomplete");
  } catch (error) {
    console.error("Could not load data/words.json", error);
    databaseWarning = "The main database could not be loaded. A limited built-in word list is being used.";
    window.appData = { words: normalizeWords({ words: window.STARTER_WORDS || [] }) };
    $("phoneticPrompt").textContent = "डेटाबेस लोड झाला नाही";

  }

  window.sessionMastered = new Set();
  window.sessionMissed = new Map();

  function escapeXml(value) {
    return String(value ?? "").replace(/[<>&'\"]/g, char => ({
      "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '\"': "&quot;"
    })[char]);
  }

  function downloadDatabaseXls() {
    const rows = [
      ["word", "phonetic", "customHint"],
      ...window.appData.words.map(item => [item.word, item.phonetic, item.customHint])
    ];

    const worksheetRows = rows.map(row => {
      const cells = row.map(value =>
        `<Cell><Data ss:Type="String">${escapeXml(value)}</Data></Cell>`
      ).join("");
      return `<Row>${cells}</Row>`;
    }).join("");

    // Excel 2003 XML Spreadsheet format, which opens in Excel as an .xls workbook.
    const workbook = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Words">
  <Table>${worksheetRows}</Table>
 </Worksheet>
</Workbook>`;

    const blob = new Blob(["\uFEFF", workbook], {
      type: "application/vnd.ms-excel;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `English-Spelling-Database-${window.appData.words.length}-words.xls`;
    link.title = `Download all ${window.appData.words.length} words`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function switchView(id) {
    document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view.id === id));
    document.querySelectorAll(".tab").forEach(tab => tab.classList.toggle("active", tab.dataset.view === id));
    if (id === "masteredView") Library.renderMastered();
  }

  window.refreshAll = () => {
    Library.renderMastered();
  };

  document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => switchView(tab.dataset.view)));
  $("answerForm").addEventListener("submit", Practice.submit);
  $("hintBtn").addEventListener("click", Practice.manualHint);
  $("showAnswerBtn").addEventListener("click", Practice.showAnswer);
  $("skipBtn").addEventListener("click", Practice.skip);
  $("nextBtn").addEventListener("click", Practice.nextWord);
  $("newSessionBtn").addEventListener("click", Practice.newSession);
  $("downloadDatabaseBtn").addEventListener("click", downloadDatabaseXls);
  $("practiceFilter").addEventListener("change", Practice.start);
  $("masteredSearch").addEventListener("input", Library.renderMastered);

  const downloadButton = $("downloadDatabaseBtn");
  if (downloadButton) {
    downloadButton.textContent = `Download database (${window.appData.words.length} words .xls)`;
    downloadButton.title = `Export all ${window.appData.words.length} database records`;
  }
  window.refreshAll();
  Practice.start();
  if (databaseWarning) $("promptHelp").textContent = databaseWarning;
})();