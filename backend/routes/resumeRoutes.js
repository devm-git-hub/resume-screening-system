const express = require("express");
const router = express.Router();
const { uploadResume, getResumeById, getMyResumes, deleteResume } = require("../controllers/resumeController");
const { getResumeFile } = require("../controllers/resumeFileController");
const { protect, authorize } = require("../middleware/auth");
const { attachCandidate } = require("../middleware/profile");
const upload = require("../middleware/upload");

// attachCandidate runs BEFORE multer so we never save a file for a missing profile
router.post("/upload", protect, authorize("candidate"), attachCandidate, upload.single("resume"), uploadResume);
router.get("/mine", protect, authorize("candidate"), attachCandidate, getMyResumes);
// the original file; the controller checks who is allowed to see which resume
router.get("/:id/file", protect, getResumeFile);
router.get("/:id", protect, getResumeById);
router.delete("/:id", protect, authorize("candidate"), attachCandidate, deleteResume);

module.exports = router;