import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PublicPortalShell from "../components/PublicPortalShell";
import { apiRequest } from "../lib/apiClient";
import { useAuth } from "../lib/authStore";

export default function PublicHackathonsPage() {
  const { user } = useAuth();
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest("/hackathons")
      .then((res) => {
        if (active) {
          setHackathons(res?.data || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setHackathons([]);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicPortalShell
      activeRoute="hackathons"
      eyebrow="HACKATHONS & BUILD SPRINTS"
      title="Club Hackathons"
      subtitle="Team hardware sprints, prototype builds, and rubric-judged competitions open to club members and external participants."
      heroTone="dark"
      heroAction={
        user ? (
          <Link to="/admin" className="brutal-btn">
            OPEN HACKATHON DASHBOARD
          </Link>
        ) : (
          <Link to="/register" className="brutal-btn">
            GET PARTICIPANT PASS
          </Link>
        )
      }
    >
      {loading ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Loading hackathons...</p>
        </div>
      ) : hackathons.length === 0 ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">No hackathons scheduled yet</p>
          <p className="portal-empty-box__desc">
            Upcoming hardware build sprints and hackathon rules will appear here when published.
          </p>
        </div>
      ) : (
        <div className="brutal-grid">
          {hackathons.map((hack) => (
            <article key={hack.id} className="brutal-card">
              <div>
                <div className="brutal-card__badges">
                  <span className="brutal-pill brutal-pill--yellow">
                    {hack.status.replace(/_/g, " ")}
                  </span>
                  <span className="brutal-pill">Hackathon</span>
                </div>

                <h2 className="brutal-card__title">
                  <Link to={`/hackathons/${hack.id}`}>{hack.title}</Link>
                </h2>
                <p className="brutal-card__desc">{hack.description}</p>
              </div>

              <div>
                <div className="brutal-card__meta">
                  <span>Starts {new Date(hack.startsAt).toLocaleDateString()}</span>
                  <span>
                    Team size: {hack.minTeamSize}-{hack.maxTeamSize} members
                  </span>
                </div>

                <div className="brutal-card__actions">
                  <Link to={`/hackathons/${hack.id}`} className="brutal-btn">
                    View Rules &amp; Teams
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PublicPortalShell>
  );
}
