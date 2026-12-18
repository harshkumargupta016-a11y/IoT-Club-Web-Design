import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PublicPortalShell from "../components/PublicPortalShell";
import { EXPLORE_CARDS } from "../constants";
import { apiRequest } from "../lib/apiClient";
import { useAuth } from "../lib/authStore";

const FALLBACK_PROJECTS = EXPLORE_CARDS.map((card, i) => ({
  id: card.id,
  code: `O${i + 1}`,
  category: card.category,
  title: card.title,
  summary: card.desc,
  level: "ENTRY-LEVEL",
  tags: [card.category.toLowerCase()],
  status: "active",
  featured: true,
}));

export default function PublicProjectsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [projects, setProjects] = useState(null);
  const [loading, setLoading] = useState(true);

  const isMemberOrStaff = user && user.role !== "participant";

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const qs = params.toString();

      apiRequest(`/projects${qs ? `?${qs}` : ""}`)
        .then((res) => {
          if (active) {
            setProjects(res?.data || []);
            setLoading(false);
          }
        })
        .catch(() => {
          if (active) {
            const q = search.trim().toLowerCase();
            setProjects(
              FALLBACK_PROJECTS.filter((p) => {
                if (statusFilter && p.status !== statusFilter) return false;
                if (q && !`${p.title} ${p.summary} ${p.category}`.toLowerCase().includes(q)) {
                  return false;
                }
                return true;
              })
            );
            setLoading(false);
          }
        });
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, statusFilter]);

  return (
    <PublicPortalShell
      activeRoute="projects"
      eyebrow="ENGINEERING BUILDS"
      title="IoT Club Projects"
      subtitle="Hardware builds, PCB layouts, embedded firmware, and connected telemetry systems engineered by club members."
      heroTone="blue"
      heroAction={
        isMemberOrStaff ? (
          <Link to="/admin" className="brutal-btn">
            OPEN PROJECT WORKSPACE
          </Link>
        ) : (
          <Link to="/join" className="brutal-btn">
            APPLY TO BUILD WITH US
          </Link>
        )
      }
    >
      <div className="brutal-toolbar">
        <div className="brutal-field">
          <label htmlFor="pub-proj-search" className="brutal-field__label">
            SEARCH PROJECTS
          </label>
          <input
            id="pub-proj-search"
            type="search"
            className="brutal-input"
            placeholder="ESP32, LoRa, PCB..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="brutal-field">
          <label htmlFor="pub-proj-status" className="brutal-field__label">
            BUILD STATUS
          </label>
          <select
            id="pub-proj-status"
            className="brutal-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All public builds</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Loading projects...</p>
        </div>
      ) : !projects || projects.length === 0 ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">No public projects found</p>
          <p className="portal-empty-box__desc">
            Active and completed hardware builds will appear here once approved.
          </p>
        </div>
      ) : (
        <div className="brutal-grid">
          {projects.map((project, idx) => (
            <article key={project.id} className="brutal-card">
              <div>
                <div className="brutal-card__badges">
                  <span className="brutal-pill brutal-pill--yellow">
                    {project.code || `#${String(idx + 1).padStart(2, "0")}`}
                  </span>
                  <span className="brutal-pill">{project.category}</span>
                  <span className="brutal-pill brutal-pill--navy">{project.status}</span>
                </div>

                <h2 className="brutal-card__title">
                  <Link to={`/projects/${project.id}`}>{project.title}</Link>
                </h2>
                <p className="brutal-card__desc">{project.summary}</p>
              </div>

              <div>
                {project.tags?.length > 0 && (
                  <div className="brutal-card__badges">
                    {project.tags.map((tag) => (
                      <span key={tag} className="brutal-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="brutal-card__actions">
                  <Link to={`/projects/${project.id}`} className="brutal-btn">
                    Inspect Build
                  </Link>
                  {project.guideUrl && (
                    <a
                      href={project.guideUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brutal-btn brutal-btn--secondary"
                    >
                      Guide ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PublicPortalShell>
  );
}
