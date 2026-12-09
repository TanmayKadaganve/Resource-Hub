import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../Navbar";
import API from "../api";
import mentors from "../data/mentors";
import "./MentorshipPage.css";

const projects = { "Mini Project": 5, "Community Project": 3 };

export default function MentorshipPage() {
  const branch = (localStorage.getItem("facultyBranch") || "").toUpperCase();
  const token = localStorage.getItem("facultyToken");
  const [students, setStudents] = useState([]);
  const [projectType, setProjectType] = useState("");
  const [mentorRole, setMentorRole] = useState("");
  const [mentorName, setMentorName] = useState("");
  const [editing, setEditing] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", section: "", teamNumber: "", guide: "", coGuide: "" });
  const eligibleMentors = useMemo(() => mentors.filter((m) => m.branch === branch && m.projectType === projectType), [branch, projectType]);
  const mentorOptions = [...new Set(eligibleMentors.map((m) => m.name))];
  const request = async (path = "", options = {}) => {
    const response = await fetch(`${API}/mentorship${path}`, { ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Mentorship request failed.");
    return result;
  };
  const load = useCallback(async () => { try { setStudents((await request()).students); } catch (e) { setError(e.message); } }, [token]);
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, [load]);
  const save = async (event) => {
    event.preventDefault(); setError("");
    try {
      await request(editing ? `/${editing}` : "", { method: editing ? "PUT" : "POST", body: JSON.stringify({ ...form, branch, projectType, semester: projects[projectType] }) });
      setForm({ name: "", section: "", teamNumber: "", guide: "", coGuide: "" }); setEditing(""); setShowForm(false); await load();
    } catch (e) { setError(e.message); }
  };
  const edit = (student) => { setEditing(student._id); setShowForm(true); setForm({ name: student.name, section: student.section || "", teamNumber: student.teamNumber ? String(student.teamNumber) : "", guide: student.guide, coGuide: student.coGuide }); };
  const remove = async (student) => { if (!window.confirm(`Remove ${student.name}?`)) return; try { await request(`/${student._id}`, { method: "DELETE" }); await load(); } catch (e) { setError(e.message); } };
  const normalize = (value) => String(value || "").trim().toLocaleLowerCase();
  const listedStudents = students.filter((s) => {
    const recordProject = s.projectType || (Number(s.semester) === 5 ? "Mini Project" : Number(s.semester) === 3 ? "Community Project" : "");
    const assignedMentor = mentorRole === "Guide" ? s.guide : s.coGuide;
    return recordProject === projectType && normalize(assignedMentor) === normalize(mentorName);
  });
  const teamKey = (student) => {
    const rawTeam = student.teamNumber ?? student.teamNo ?? student.team?.number ?? student.team;
    const number = Number(String(rawTeam ?? "").match(/\d+/)?.[0]);
    return Number.isInteger(number) && number > 0 ? String(number) : "1";
  };
  const teams = listedStudents.reduce((groups, student) => ({ ...groups, [teamKey(student)]: [...(groups[teamKey(student)] || []), student] }), {});
  const orderedTeams = Object.entries(teams).sort(([left], [right]) => {
    if (left === "Unassigned") return 1;
    if (right === "Unassigned") return -1;
    return Number(left) - Number(right);
  });

  return <><Navbar /><main className="mentor-page"><header><h1>Mentorship</h1><p>{branch} · project students by mentor</p></header>
    {!token ? <p className="mentor-message">Log in as faculty to view and manage your branch’s student list.</p> : <section className="mentor-panel">
      <h2>1. Select project</h2><div className="mentor-guides">{Object.entries(projects).map(([name, semester]) => <button type="button" className={projectType === name ? "selected" : ""} key={name} onClick={() => { setProjectType(name); setMentorRole(""); setMentorName(""); setEditing(""); }}>{name} · Semester {semester}</button>)}</div>
      {projectType && <><h2>2. Choose your role</h2><div className="mentor-guides">{["Guide", "Co-guide"].map((role) => <button type="button" className={mentorRole === role ? "selected" : ""} key={role} onClick={() => { setMentorRole(role); setMentorName(""); }}>{role}</button>)}</div></>}
      {mentorRole && <label className="mentor-name-select">3. Select your name<select value={mentorName} onChange={(e) => setMentorName(e.target.value)}><option value="">Choose {mentorRole.toLowerCase()}</option>{mentorOptions.map((name) => <option key={name}>{name}</option>)}</select></label>}
      {mentorName && <><h2 className="mentor-list-title">Student list</h2>{listedStudents.length ? <div className="mentor-team-grid">{orderedTeams.map(([team, members]) => <section className="mentor-team" key={team}><h3>Team {team}</h3><div className="mentor-student mentor-student-head"><strong>Student name</strong><strong>Section</strong><span>Actions</span></div>{members.map((s) => <article className="mentor-student" key={s._id}><strong className="mentor-student-name">{s.name}</strong><span className="mentor-section">{s.section || "—"}</span><div className="mentor-actions"><button type="button" className="mentor-edit" onClick={() => edit(s)}>Edit</button><button type="button" className="mentor-remove" onClick={() => remove(s)}>Remove</button></div></article>)}</section>)}</div> : <p className="mentor-empty">No students listed yet.</p>}
        {!showForm ? <button type="button" className="mentor-add-bottom" onClick={() => { setEditing(""); setForm({ name: "", section: "", teamNumber: "", guide: "", coGuide: "" }); setShowForm(true); }}>＋ Add student</button> : <section className="mentor-add-panel"><h2>{editing ? "Edit student" : "Add student details"}</h2><form className="mentor-form" onSubmit={save}><label>Student name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Section<input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} placeholder="e.g. A" /></label><label>Team number<input required type="number" min="1" max="999" value={form.teamNumber} onChange={(e) => setForm({ ...form, teamNumber: e.target.value })} /></label><label>Guide<select required value={form.guide} onChange={(e) => setForm({ ...form, guide: e.target.value })}><option value="">Select guide</option>{mentorOptions.map((n) => <option key={n}>{n}</option>)}</select></label><label>Co-guide<select required value={form.coGuide} onChange={(e) => setForm({ ...form, coGuide: e.target.value })}><option value="">Select co-guide</option>{mentorOptions.filter((n) => n !== form.guide).map((n) => <option key={n}>{n}</option>)}</select></label><button className="mentor-save">{editing ? "Save changes" : "Save student"}</button><button type="button" onClick={() => { setShowForm(false); setEditing(""); }}>Cancel</button></form></section>}</>}
      {error && <p role="alert" className="mentor-error">{error}</p>}
    </section>}</main></>;
}

