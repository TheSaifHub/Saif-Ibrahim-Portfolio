import type { Metadata } from "next";
import CaseStudy, { Chapter, Facts, names, Versus } from "@/components/CaseStudy";
import { RipScores } from "@/components/Charts";
import Film from "@/components/Film";
import Water from "@/components/Water";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "RipWatch, spotting rip currents on video",
  description: "Case study of RipWatch, a rip current detection prototype built around OpenCV 5, with its real scores, a data leak and its limits.",
  alternates: { canonical: "/ripwatch/" },
};

export default function Page() {
  return (
    <CaseStudy
      opening={
        <header className="open-rip" data-tone="dark">
          <Water />
          <h1>{names.rip}</h1>
          <div className="open-rip-in">
            <div className="open-words">
              <p className="lead">A rip current is a narrow, fast flow of water moving away from the beach. RipWatch aims to flag possible rips and ask a person before any warning is raised.</p>
              <p className="actions"><a className="btn" href={`${site.github}/ripwatch`}>View the code</a></p>
              <Facts items={[["My role", "Computer vision: data, training, evaluation and inference"], ["Built with", "OpenCV 5, YOLO26 segmentation, PyTorch, ONNX"], ["Status", "Work in progress, results as of 24 December 2026"]]} />
            </div>
            <Film src="/video/ripwatch.mp4" poster="/img/ripwatch-poster.webp" label="74-second captioned explainer: what a rip current is, how RipWatch looks for one, and what it still misses" />
          </div>
        </header>
      }
      next={{ href: "/stock-ai-analyst", tone: "light", look: "on-lavender", name: names.stock, label: "Stock AI Analyst" }}
    >
      <Chapter title="Mixed from a drone, weak from the ground" look="on-ivory">
        <p>On the official RipVIS validation videos, the model averages 0.393 mask mAP50 across 19 rip videos with no known overlap with its training data. The 95% interval is wide, from 0.240 to 0.555.</p>
        <p>The average hides the main weakness. At the default confidence it finds almost no rips in ground-level footage, and those rips make up only 8.3% of the training labels.</p>
      </Chapter>
      <section className="plate on-ivory"><RipScores /></section>
      <section className="leak on-butter">
        <h2>The leak that flattered my score</h2>
        <Versus label="Internal score: 0.386 before, 0.165 after removing the affected groups" max={0.386} rows={[{ value: 0.386, show: "0.386", text: "Internal score with the leak" }, { value: 0.165, show: "0.165", text: "With the affected groups removed", hot: true }]} />
        <div className="prose">
          <p>Three validation videos scored above 0.99, which looked too good. One showed the same beach as a training video, and the other two were probably filmed on the same coast. Removing the affected groups cut the internal score from 0.386 to 0.165.</p>
          <p>I reported the lower number and left the split unchanged, so that later runs can still be compared.</p>
        </div>
      </section>
      <section className="chapter on-ivory">
        <h2>What I built</h2>
        <ul className="lines">
          <li>Checks on 18,389 images, 34.3% of them with no rip, so the model also learns what calm water looks like</li>
          <li>A split by beach and not by frame: 112 training videos in 41 beach groups</li>
          <li>Inference using only OpenCV and NumPy, which matched PyTorch on all 59 detections across 120 images</li>
          <li>Five deliberate bugs kept as unit tests, to prove the comparison can fail</li>
        </ul>
      </section>
      <Chapter title="Known limits" look="on-burgundy">
        <p>It raised a false alarm in 17.4% of frames on five videos with no rip. It needs about 0.6 seconds per image on a laptop processor, so it isn’t real-time. It is a research prototype and must not be used for real beach safety decisions.</p>
      </Chapter>
      <Chapter title="What comes next" look="on-ivory">
        <p>Optical flow, to check each detection against how the water moves, then smoothing across frames, swimmer detection and a human approval step.</p>
      </Chapter>
    </CaseStudy>
  );
}
