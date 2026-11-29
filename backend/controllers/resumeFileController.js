// Streams the ORIGINAL uploaded resume file (PDF / DOCX) back to the browser.
const fs = require("fs");
const path = require("path");
const Resume = require("../models/Resume");
const Candidate = require("../models/Candidate");

const MIME = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// @route  GET /api/resumes/:id/file          (?download=1 forces a download)
// @access candidates: their OWN resume only | recruiters and admins: any resume
const getResumeFile = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ success: false, message: "Resume not found" });

    if (req.user.role === "candidate") {
      const candidate = await Candidate.findOne({ user: req.user._id });
      if (!candidate || String(resume.candidate) !== String(candidate._id)) {
        return res.status(403).json({ success: false, message: "You can only view your own resume" });
      }
    }

    // never serve anything outside the uploads folder
    const uploadRoot = path.resolve(process.env.UPLOAD_DIR || "uploads");
    const filePath = path.resolve(resume.storagePath || "");
    if (!filePath.startsWith(uploadRoot + path.sep)) {
      return res.status(400).json({ success: false, message: "Invalid file location" });
    }
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "The original file is no longer on the server. Ask the candidate to upload it again.",
      });
    }

    const disposition = req.query.download ? "attachment" : "inline";
    res.setHeader("Content-Type", MIME[resume.fileType] || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `${disposition}; filename*=UTF-8''${encodeURIComponent(resume.originalFileName || "resume")}`
    );
    res.setHeader("Cache-Control", "private, no-store"); // personal data: don't cache
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

module.exports = { getResumeFile };