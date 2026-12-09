import express from "express";
import mongoose from "mongoose";
import Mentee from "../models/Mentee.js";
import { facultyAuth } from "../middleware/facultyAuth.js";
import { adminAuth } from "../middleware/adminAuth.js";

const router = express.Router();
const branches = ["FIRST YEAR", "CSE", "AIML", "ECE", "MECHANICAL", "CIVIL"];
const clean = (body) => ({ name: String(body.name || "").trim(), branch: String(body.branch || "").trim().toUpperCase(), semester: Number(body.semester), projectType: String(body.projectType || "").trim(), section: String(body.section || "").trim(), teamNumber: Number(body.teamNumber), guide: String(body.guide || "").trim(), coGuide: String(body.coGuide || "").trim() });
const valid = (s) => s.name && branches.includes(s.branch) && Number.isInteger(s.semester) && s.semester >= 1 && s.semester <= 8 && Number.isInteger(s.teamNumber) && s.teamNumber >= 1 && s.teamNumber <= 999 && ["Mini Project", "Community Project"].includes(s.projectType) && s.guide && s.coGuide;

router.get("/", facultyAuth, async (req, res) => {
  const branch = req.faculty.branch.toUpperCase();
  const records = await Mentee.find({ branch }).sort({ guide: 1, semester: 1, name: 1 }).lean();
  const students = records.map((record) => ({ ...record, teamNumber: record.teamNumber ?? record.teamNo ?? record.team }));
  res.json({ students });
});
router.post("/", facultyAuth, async (req, res) => {
  const student = clean({ ...req.body, branch: req.faculty.branch });
  if (!valid(student)) return res.status(400).json({ message: "Enter a student name, valid semester, and guide." });
  res.status(201).json({ student: await Mentee.create(student) });
});
router.put("/:id", facultyAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student record." });
  const student = clean({ ...req.body, branch: req.faculty.branch });
  if (!valid(student)) return res.status(400).json({ message: "Enter a student name, valid semester, and guide." });
  const updated = await Mentee.findOneAndUpdate({ _id: req.params.id, branch: req.faculty.branch.toUpperCase() }, student, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ message: "Student record not found." });
  res.json({ student: updated });
});
router.delete("/:id", facultyAuth, async (req, res) => {
  const removed = await Mentee.findOneAndDelete({ _id: req.params.id, branch: req.faculty.branch.toUpperCase() });
  if (!removed) return res.status(404).json({ message: "Student record not found." });
  res.json({ message: "Student removed." });
});

router.get("/admin/all", adminAuth, async (_req, res) => res.json({ students: await Mentee.find().sort({ branch: 1, guide: 1, semester: 1, name: 1 }).lean() }));
router.post("/admin", adminAuth, async (req, res) => {
  const student = clean(req.body);
  if (!valid(student)) return res.status(400).json({ message: "Enter valid student, branch, semester, and guide details." });
  res.status(201).json({ student: await Mentee.create(student) });
});
router.put("/admin/:id", adminAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student record." });
  const student = clean(req.body);
  if (!valid(student)) return res.status(400).json({ message: "Enter valid student, branch, semester, and guide details." });
  const updated = await Mentee.findByIdAndUpdate(req.params.id, student, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ message: "Student record not found." });
  res.json({ student: updated });
});
router.delete("/admin/:id", adminAuth, async (req, res) => {
  const removed = await Mentee.findByIdAndDelete(req.params.id);
  if (!removed) return res.status(404).json({ message: "Student record not found." });
  res.json({ message: "Student removed." });
});

export default router;
