import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import PublicPortalShell from "../components/PublicPortalShell";
import { apiRequest } from "../lib/apiClient";

export default function PublicProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest(`/projects/${id}`)
      .then((res) => {
        if (active) {
          setProject(res.data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err.message || "Project not found.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <PublicPortalShell
      activeRoute="projects"
      eyebrow="ENGINEERING BUILD DETAIL"
      title={project?.title || "Project Detail"}
      subtitle={project?.category || "IoT Club Hardware & Firmware Build"}
      heroTone="blue"
    >
      <Link to="/projects" className="brutal-back-link">
        ← Back to all projects
      </Link>

      {loading ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Loading project...</p>
        </div>
      ) : errorMsg || !project ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Project unavailable</p>
          <p className="portal-empty-box__desc">{errorMsg}</p>
        </div>
      ) : (
        <div className="brutal-detail-layout">
          <article className="brutal-card">
            <div>
              <div className="brutal-card__badges">
                {project.code && <span className="brutal-pill brutal-pill--yellow">{project.code}</span>}
                <span className="brutal-pill">{project.level || "ENTRY-LEVEL"}</span>
                <span className="brutal-pill brutal-pill--navy">{project.status}</span>
              </div>
              <h2 className="brutal-card__title">{project.title}</h2>
              <p className="brutal-card__desc">{project.summary}</p>
            </div>
            {project.tags?.length > 0 && (
              <div className="brutal-card__badges">
                {project.tags.map((t) => (
                  <span key={t} className="brutal-pill">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </article>

          <aside className="brutal-card">
            <div>
              <h3 className="brutal-card__title">Resources</h3>
              <p className="brutal-card__desc">
                Explore starter guides, schematics, or apply to collaborate with the club build team.
              </p>
            </div>
            <div className="brutal-card__actions">
              {project.guideUrl && (
                <a
                  href={project.guideUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brutal-btn"
                >
                  Open Starter Guide ↗
                </a>
              )}
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brutal-btn brutal-btn--secondary"
                >
                  Repository ↗
                </a>
              )}
              <Link to="/join" className="brutal-btn brutal-btn--secondary">
                Join Build Team
              </Link>
            </div>
          </aside>
        </div>
      )}
    </PublicPortalShell>
  );
}
