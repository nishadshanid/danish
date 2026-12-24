import { Icon } from "../components/Icon";
import { FollowBand, SectionHead } from "../components/ui";
import { EXTRAS, LINKS, MUST, runtime } from "../data";
import { Link } from "../router";

export function Recaps() {
  return (
    <>
      <section className="page-title">
        <p className="eyebrow">No time to watch?</p>
        <h1>recaps</h1>
        <p>Every must-watch film, explained by Danish in a few minutes.</p>
      </section>

      <section style={{ marginTop: 22 }}>
        <div className="tiles recap-tiles">
          {MUST.map((t, i) => {
            const r = LINKS.recaps[t.id];
            const ready = !!(r && (r.youtube || r.instagram || r.long));
            return (
              <Link key={t.id} to={`/t/${t.id}`} className="tile">
                <div className="tile-art"><img src={`/backdrops/${t.id}.webp`} alt="" loading="lazy" /></div>
                <span className={`tag ${ready ? "green" : "soon"}`}>{ready ? <><Icon name="play" size={10} /> Recap</> : "Coming soon"}</span>
                <h3 style={{ textTransform: "none" }}>{t.title}</h3>
                <p>{i + 1} of {MUST.length} · {runtime(t.minutes)} film in minutes</p>
              </Link>
            );
          })}
        </div>
      </section>

      {EXTRAS.map((g) => (
        <section key={g.group}>
          <SectionHead eyebrow="More from the countdown" title={g.group} />
          <div className="points plain">
            {g.items.map((it) => {
              const links: [string, string, string][] = [["youtube", "Long video", it.long ?? ""], ["youtube", "Short", it.url], ["instagram", "Reel", it.ig]];
              const ready = links.filter((l) => l[2]);
              return (
                <li key={it.title} style={{ listStyle: "none" }}>
                  <span className="tag">{it.tag}</span>
                  <div>
                    <b>{it.title}</b>
                    {ready.length ? (
                      <div className="recap-links" style={{ marginTop: 8 }}>
                        {ready.map(([icon, label, url]) => (
                          <a key={label} className="btn social small" href={url} target="_blank" rel="noopener"><Icon name={icon} size={16} /> {label}</a>
                        ))}
                      </div>
                    ) : (
                      <span className="muted"> · coming soon</span>
                    )}
                  </div>
                </li>
              );
            })}
          </div>
        </section>
      ))}

      <section>
        <FollowBand line="A new recap almost every day. Follow to get it first." />
      </section>
    </>
  );
}
