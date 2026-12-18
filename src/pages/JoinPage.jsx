import MembershipForm from "../components/MembershipForm";
import MembershipInfo from "../components/MembershipInfo";
import PublicPortalShell from "../components/PublicPortalShell";
import "../styles/JoinSection.css";

export default function JoinPage() {
  return (
    <PublicPortalShell
      activeRoute="join"
      eyebrow="CLUB APPLICATION"
      title="Apply to Join"
      subtitle="Submit your membership application, choose your club track, and create your account after approval."
      heroTone="blue"
    >
      <div className="join-section__grid join-section__grid--top">
        <MembershipInfo />
        <MembershipForm />
      </div>
    </PublicPortalShell>
  );
}
