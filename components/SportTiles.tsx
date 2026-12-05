import Link from "next/link";
import { SPORT_IDS, SPORTS, type Sport, dims, formationNames } from "@/lib/sports";
import { Markings, SurfaceBg, SurfaceDefs } from "./Surface";

const PAD = 3;

function players(sport: Sport): number {
  if (sport.place === "relative") return Object.values(sport.formations)[0].length;
  return Object.values(sport.home)[0].length;
}

export function SportMini({ sport }: { sport: Sport }) {
  const { W, H } = dims(sport);
  return (
    <svg className="tile-surface" viewBox={`${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <SurfaceDefs />
      </defs>
      <SurfaceBg sport={sport} W={W} H={H} pad={PAD * 4} />
      <Markings sport={sport} />
    </svg>
  );
}

/** Every sport on the board, as wide tiles that open it. */
export function SportTiles() {
  return (
    <ul className="tiles">
      {SPORT_IDS.map((id) => {
        const s = SPORTS[id];
        const sets = formationNames(s, "home").length;
        return (
          <li key={id}>
            <Link className={`tile tile-${id}`} href={`/board?sport=${id}`}>
              <SportMini sport={s} />
              <span className="tile-text">
                <span className="tile-name">{s.name}</span>
                <span className="tile-blurb">{s.blurb}</span>
                <span className="tile-facts">
                  {s.size ?? `${s.lengthM} × ${s.widthM} m`} · {players(s)} a side · {sets} set-ups
                </span>
              </span>
              <span className="tile-go">Open board →</span>
            </Link>
          </li>
        );
      })}
      <li>
        <div className="tile tile-soon">
          <span className="tile-text">
            <span className="tile-name">More on the way</span>
            <span className="tile-blurb">Rugby, netball and ultimate frisbee are next.</span>
          </span>
        </div>
      </li>
    </ul>
  );
}
