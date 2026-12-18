import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import PublicPortalShell from "../components/PublicPortalShell";
import { apiRequest } from "../lib/apiClient";

export default function PublicHackathonDetailPage() {
  const { id } = useParams();
  const [hack, setHack] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest(`/hackathons/${id}`)
      .then((res) => {
        if (active) {
          setHack(res.data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err.message || "Hackathon not found.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <PublicPortalShell
      activeRoute="hackathons"
      eyebrow="HACKATHON DETAIL"
      title={hack?.title || "Hackathon"}
      subtitle="Team hardware sprints, prototype builds, and rubric-judged competitions."
      heroTone="dark"
    >
      <Link to="/hackathons" className="brutal-back-link">
        ← Back to Hackathons
      </Link>

      {loading ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Loading hackathon...</p>
        </div>
      ) : errorMsg || !hack ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Hackathon unavailable</p>
          <p className="portal-empty-box__desc">{errorMsg}</p>
        </div>
      ) : (
        <article className="brutal-card">
          <div className="brutal-card__badges">
            <span className="brutal-pill brutal-pill--yellow">
              {hack.status.replace(/_/g, " ")}
            </span>
            <span className="brutal-pill">
              Teams: {hack.minTeamSize}-{hack.maxTeamSize} members
            </span>
          </div>
          <h2 className="brutal-card__title">{hack.title}</h2>
          <p className="brutal-card__desc">{hack.description}</p>
          <div className="brutal-card__actions">
            <Link to="/register" className="brutal-btn">
              Get Participant Pass
            </Link>
            <Link to="/join" className="brutal-btn brutal-btn--secondary">
              Apply for Club Membership
            </Link>
          </div>
        </article>
      )}
    </PublicPortalShell>
  );
}
