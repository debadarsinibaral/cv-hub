const express = require("express");
const multer = require("multer");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));
app.use("/resumes", express.static("resumes"));

// Set up file upload folder
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "resumes"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage: storage });

// Upload route
app.post("/upload", upload.single("resume"), (req, res) => {
    const { name, email, skills } = req.body;
    const resumePath = "/resumes/" + req.file.filename;

    const sql = "INSERT INTO resumes (name, email, skills, resume_path) VALUES (?, ?, ?, ?)";
    const values = [name, email, skills, resumePath];

    db.query(sql, values, (err) => {
            if (err) {
                res.send("Database error");
            } else {
                res.send("Uploaded successfully");
            }
        }
    );
});

// Fetch all resumes
app.get("/resumes", (req, res) => {
    const sql = "SELECT * FROM resumes ORDER BY id DESC";
    db.query(sql, (err, results) => {
        if (err) {
            res.status(500).send("Database error");
        } else {
            res.json(results);
        }
    });
});
// app.use("/resumes", express.static("resumes"));

const fs = require("fs");

// Fetch all resumes (JSON)
app.get("/resumes", (req, res) => {
  db.query("SELECT * FROM resumes ORDER BY id DESC", (err, results) => {
    if (err) return res.status(500).send("Database error");
    res.json(results);
  });
});

// Delete resume by ID
app.delete("/resumes/:id", (req, res) => {
    const resumeId = req.params.id;

    db.query("SELECT resume_path FROM resumes WHERE id = ?", [resumeId], (err, results) => {
        if (err) return res.status(500).send("Database error");

        if (results.length === 0) {
        return res.status(404).send("Resume not found");
        }

        // Remove leading slash from resume_path if exists
        const resumePath = results[0].resume_path.replace(/^\//, "");
        const filePath = path.join(__dirname, resumePath);

        // Delete record from DB
        db.query("DELETE FROM resumes WHERE id = ?", [resumeId], (err2) => {
        if (err2) return res.status(500).send("Database error");

        // Delete file from folder
        fs.unlink(filePath, (unlinkErr) => {
            if (unlinkErr) console.warn("File not found or already deleted:", filePath);
        });

        res.send("Resume deleted successfully");
        });
    });
});

// Serve uploaded PDF files (keep at the bottom)
app.use("/resumes", express.static("resumes"));


app.listen(4000, () => console.log("Server running on http://localhost:4000"));
