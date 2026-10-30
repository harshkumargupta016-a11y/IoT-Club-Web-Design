import "../styles/HomeTracksBadge.css";

export default function HomeTracksBadge({ tracks }) {
  return (
    <div className="home-hero__tracks" role="list" aria-label="Club Focus Areas">
      {tracks.map((track) => (
        <span key={track} className="home-hero__track" role="listitem">
          {track}
        </span>
      ))}
    </div>
  );
}
