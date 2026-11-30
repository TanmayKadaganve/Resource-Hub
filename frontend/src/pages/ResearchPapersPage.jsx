import Navbar from "../Navbar";
import papers from "../data/researchPapers";
import "./ResearchPapersPage.css";

export default function ResearchPapersPage() {
  return <><Navbar /><main className="research-page"><header><h1>Research Papers</h1><p>Curated papers for student projects and study.</p></header>
    <div className="research-password">Platform password: <strong>vtu@123</strong></div>
    <section className="research-grid">{papers.filter((paper) => paper.url).length ? papers.filter((paper) => paper.url).map((paper) => <a className="research-card" key={paper.url} href={paper.url} target="_blank" rel="noreferrer"><strong>{paper.title}</strong><span className="research-open">Open ↗</span></a>) : <p>Add the research platform URL in <code>frontend/src/data/researchPapers.js</code>.</p>}</section>
  </main></>;
}
