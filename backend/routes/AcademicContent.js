import express from "express";
import Notice from "../models/Notice.js";
import AcademicLink from "../models/AcademicLink.js";

const router = express.Router();

router.get("/notices", async (_req, res) => {
  try {
    const now = new Date();
    const notices = await Notice.find({ published: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }).select("-photoData")
      .sort({ createdAt: -1 }).lean();
    res.json({ notices });
  } catch (error) {
    console.error("Public notices error:", error.message);
    res.status(500).json({ message: "Could not load notices." });
  }
});

router.get("/notices/:id/photo", async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id).select("photoData photoContentType published").lean();
    if (!notice?.published || !notice.photoData || !notice.photoContentType) return res.status(404).end();
    res.set("Content-Type", notice.photoContentType);
    res.set("Cache-Control", "public, max-age=3600");
    res.send(Buffer.from(notice.photoData, "base64"));
  } catch { res.status(404).end(); }
});

router.get("/links", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.branch) filter.branch = { $in: [String(req.query.branch).toUpperCase(), "ALL"] };
    if (req.query.scheme) filter.scheme = { $in: [String(req.query.scheme), "ALL"] };
    const links = await AcademicLink.find(filter).sort({ category: 1, title: 1 }).lean();
    res.json({ links });
  } catch (error) {
    console.error("Academic links error:", error.message);
    res.status(500).json({ message: "Could not load academic links." });
  }
});

export default router;
