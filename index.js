import express from 'express';
import bodyParser from 'body-parser';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import puppeteer from 'puppeteer';
import ejs from 'ejs';

const app = express();
const port = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Middleware
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", join(__dirname, "views"));

// Routes
app.get("/", (req, res) => {
  res.render("index");
});

app.get("/about", (req, res) => {
  res.render("about");
});

app.get("/resume-form", (req, res) => {
  res.render("resume-form");
});

app.post("/contact", (req, res) => {
  console.log(req.body);
});

app.post("/submit-resume", async (req, res) => {
  try {
    const {
      fullName, title, location, phone, email, summary,
      skills, projects, education, certifications, languages, expertise
    } = req.body;

    const resumeData = {
      fullName,
      title,
      location,
      phone,
      email,
      summary,
      skills: (skills || '').split('\n').map(s => s.trim()).filter(Boolean),
      projects: (projects || '').split('\n').map(p => p.trim()).filter(Boolean),
      education: (education || '').split('\n').map(e => e.trim()).filter(Boolean),
      certifications: (certifications || '').split('\n').map(c => c.trim()).filter(Boolean),
      languages,
      expertise
    };

    const html = await ejs.renderFile(join(__dirname, "views", "resume-template.ejs"), resumeData);

    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true
    });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fullName}.pdf"; filename*=UTF-8''${encodeURIComponent(fullName)}.pdf`
    });

    res.send(pdfBuffer);
  } catch (err) {
    console.error("PDF generation error:", err);
    res.status(500).send("Something went wrong!");
  }
});

app.listen(port, () => {
  console.log(`✅ Listening on http://localhost:${port}`);
});