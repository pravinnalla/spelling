# English Spelling Practice

## Word database

`data/words.json` is the canonical, read-only word database. It contains an object with a `words` array of 459 unique records. Every record has exactly three fields:

- `word`: English spelling.
- `phonetic`: Hindi/Marathi pronunciation prompt.
- `customHint`: Optional hint displayed during practice.

There are no category, difficulty, spelling-rule, explanation, ID, status, attempt-count, or saved-progress fields.

## Progress

Practice progress is held only in memory for the current browser session. Correct answers, missed words, hints, and mastered words are kept only in memory. They reset when the page is reloaded or closed. The **New session** button also clears the current session results.

## Updating the database

Edit `data/words.json` directly and redeploy the website. Keep each English word unique and retain exactly the three fields shown above. `data/initial-words.json` is a complete plain-array copy for database reference; the application loads `data/words.json`.

## Run locally

From the project directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. Do not open `index.html` directly with `file://`, because browsers may block loading the JSON database.

## Downloading the database

Use the **Download database (.xls)** button in the application header to export the currently loaded word database. The exported Excel-compatible workbook contains the three database columns: `word`, `phonetic`, and `customHint`. It includes all loaded words and does not include temporary practice statistics.


The Statistics tab and statistics dashboard have been removed. The application retains only Practice and Mastered Words. Session data is still used internally to identify words mastered or missed, but no statistics dashboard is displayed.


## Database download
The Download database button exports every loaded database word to an Excel-compatible `.xls` file. The bundled `js/data.js` contains the complete 459-word database as a fallback, so the download still includes all words if the JSON fetch fails on a static host. The button displays the number of words included in the export.
