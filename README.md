# English Spelling Practice

A client-side spelling practice app built with HTML, CSS and JavaScript. It stores the word library and progress in browser LocalStorage.

## Run on Ubuntu

1. Extract the ZIP file.
2. Open the `english-spelling-practice` folder.
3. Double-click `index.html`, or right-click and open it in Firefox.

No server, database, PHP, Python or Node.js is required. Internet is not required for the app logic. The optional Google Fonts import in `style.css` improves typography when internet is available; the app uses fallback fonts offline.

## Included features

- Marathi phonetic prompt, one word at a time
- Answer checking
- First incorrect attempt: spelling-rule hint
- Second incorrect attempt: custom hint
- Third incorrect attempt: reveal the answer
- Manual Show Hint button
- Skip and Next Word controls, including after revealing an answer
- Word management: add, edit, delete and search
- Mastered words list and return-to-practice action
- Practice sets: all pending, mixed, difficult and previously missed
- Session counters and statistics
- JSON export and import backup
- Reset progress without deleting word entries

## Data storage

Data is stored in LocalStorage for the browser profile used to open the app. Export a JSON backup regularly. Clearing browser site data can remove the saved word library and progress.

## Starter word list

The app includes a small starter set based on words discussed during setup. Review Marathi phonetic spellings and rule explanations, then add or edit entries in Word management. The rule fields are editable because some words do not have a simple spelling rule.
