# Student Gujarat Book

A starter website with a public PDF library. Anyone who can access the site can upload a PDF and download uploaded PDFs.

## Run on your computer

1. Install Node.js (18 or newer).
2. Extract this ZIP.
3. Open a terminal in the extracted `student-gujarat-book` folder.
4. Run:

   ```bash
   npm install
   npm start
   ```

5. Open `http://localhost:3000`.

Uploaded PDFs are stored in the `uploads/` folder.

## Important before publishing publicly

This starter intentionally allows public uploads because that was requested. That means strangers can upload files too. For a real public website, add administrator login, upload moderation, rate limits, malware scanning, backups, and persistent file storage. Many free hosting services erase local uploaded files or do not support persistent local storage. Use a persistent disk or cloud object storage for production.

Only upload PDFs you have permission to share. The app accepts PDF files up to 20 MB.
