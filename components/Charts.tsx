import { scores } from "@/lib/ripwatch-scores";

const strip = (s: number) => 40 + s * 620;

/** One dot per validation video, split by camera view. */
export function RipScores() {
  const mean = scores.reduce((a, b) => a + b.score, 0) / scores.length;
  const rows = [
    { view: "drone" as const, y: 66, label: "Drone, 16 videos" },
    { view: "ground" as const, y: 166, label: "Ground, 3 videos" },
  ];
  return (
    <figure className="chart">
      <svg viewBox="32 0 636 262" role="img" aria-label="Score for each of 19 beach videos. Sixteen drone videos range from 0 to 0.99. Three ground-level videos score 0.23, 0.02 and 0.01. The average is 0.39.">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}><line className="grid" x1={strip(t)} x2={strip(t)} y1={36} y2={200} /><text className="tick" x={strip(t)} y={222} textAnchor="middle">{t}</text></g>
        ))}
        <line className="mean" x1={strip(mean)} x2={strip(mean)} y1={20} y2={200} />
        <text className="lab strong" x={strip(mean) + 8} y={28}>Average {mean.toFixed(2)}</text>
        {rows.map(({ view, y, label }) => {
          const placed: { x: number; level: number }[] = [];
          return (
            <g key={view}>
              <text className="lab" x={40} y={y - (view === "drone" ? 42 : 32)}>{label}</text>
              {scores.filter((s) => s.view === view).sort((a, b) => a.score - b.score).map((s) => {
                const x = strip(s.score); let level = 0;
                while (placed.some((p) => Math.abs(p.x - x) < 17 && p.level === level)) level++;
                placed.push({ x, level });
                return <circle key={s.video} className={view} cx={x} cy={y + [0, -18, 18, -36][level]} r={7}><title>{`Video ${s.video}, ${view} view: ${s.score.toFixed(2)}`}</title></circle>;
              })}
            </g>
          );
        })}
        <text className="tick" x={350} y={254} textAnchor="middle">Detection score per video (mask mAP50, 1 is perfect)</text>
      </svg>
      <figcaption>Each dot is one beach video with no known overlap with the training data. The model copes with some drone footage and nearly fails from the ground, which is where a fixed beach camera would be.</figcaption>
    </figure>
  );
}

const auc = (a: number) => 40 + ((a - 0.4) / 0.22) * 620;

/** Final test score with its 95% interval, against a coin flip. */
export function StockInterval() {
  return (
    <figure className="chart">
      <svg viewBox="32 0 636 204" role="img" aria-label="Model AUC. Development 0.539. Final test 0.511 with a 95 percent interval from 0.427 to 0.594, which includes 0.5, the score of a coin flip.">
        {[0.4, 0.45, 0.5, 0.55, 0.6].map((t) => (
          <g key={t}><line className="grid" x1={auc(t)} x2={auc(t)} y1={34} y2={140} /><text className="tick" x={auc(t)} y={162} textAnchor="middle">{t.toFixed(2)}</text></g>
        ))}
        <line className="mean" x1={auc(0.5)} x2={auc(0.5)} y1={24} y2={140} /><text className="lab strong" x={auc(0.5)} y={16} textAnchor="middle">Coin flip</text>
        <text className="lab" x={40} y={56}>While building</text><circle className="drone" cx={auc(0.539)} cy={52} r={7} /><text className="lab strong" x={auc(0.539) + 14} y={57}>0.539</text>
        <text className="lab" x={40} y={92}>Final test</text><line className="ci" x1={auc(0.42718)} x2={auc(0.5941)} y1={116} y2={116} /><circle className="drone" cx={auc(0.5108)} cy={116} r={7} /><text className="lab strong" x={auc(0.5108) + 12} y={104}>0.511</text>
        <text className="tick" x={350} y={196} textAnchor="middle">AUC, how well the model ranks up days above down days</text>
      </svg>
      <figcaption>The bar is the 95% interval. It includes the coin flip, so the test on 248 unseen days found no reliable signal.</figcaption>
    </figure>
  );
}
