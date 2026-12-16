const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const UPLOAD_DIR = path.join(__dirname, "uploads");
const PUBLIC_DIR = path.join(__dirname, "public");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
app.use(express.static(PUBLIC_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const safeBase = path.basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 70) || "book";
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeBase}.pdf`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isPdfMime = file.mimetype === "application/pdf";
    if (ext === ".pdf" && isPdfMime) return cb(null, true);
    cb(new Error("Only PDF files are allowed."));
  }
});

function getBooks() {
  return fs.readdirSync(UPLOAD_DIR)
    .filter(name => name.toLowerCase().endsWith(".pdf"))
    .map(name => {
      const full = path.join(UPLOAD_DIR, name);
      const stat = fs.statSync(full);
      return {
        id: name,
        title: name.replace(/^\d+-[a-f0-9]+-/, "").replace(/\.pdf$/i, "").replace(/[-_]/g, " "),
        size: stat.size,
        uploadedAt: stat.mtime.toISOString(),
        url: `/download/${encodeURIComponent(name)}`
      };
    })
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

app.get("/api/books", (_req, res) => res.json(getBooks()));

app.post("/api/upload", upload.single("pdf"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Choose a PDF file." });
  res.status(201).json({ message: "PDF uploaded successfully.", book: {
    title: path.basename(req.file.originalname, ".pdf"),
    url: `/download/${encodeURIComponent(req.file.filename)}`
  }});
});

app.get("/download/:filename", (req, res) => {
  const filename = path.basename(req.params.filename);
  if (!filename.toLowerCase().endsWith(".pdf")) return res.sendStatus(400);
  const full = path.join(UPLOAD_DIR, filename);
  if (!fs.existsSync(full)) return res.sendStatus(404);
  res.download(full, filename.replace(/^\d+-[a-f0-9]+-/, ""));
});

app.use((err, _req, res, _next) => {
  const message = err.code === "LIMIT_FILE_SIZE"
    ? "File is too large. Maximum size is 20 MB."
    : err.message || "Upload failed.";
  res.status(400).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`Student Gujarat Book running at http://localhost:${PORT}`);
});