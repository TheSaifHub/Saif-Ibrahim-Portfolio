import type { Metadata } from "next";
import CaseStudy, { Chapter, Facts, names, Versus } from "@/components/CaseStudy";
import { StockInterval } from "@/components/Charts";
import MarketDots from "@/components/MarketDots";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Stock AI Analyst, an honest no",
  description: "Case study of Stock AI Analyst, a SENSEX next-day prediction study with a locked final test, a near coin-flip result and a public model card.",
  alternates: { canonical: "/stock-ai-analyst/" },
};

export default function Page() {
  return (
    <CaseStudy
      opening={
        <header className="open-stock" data-tone="light">
          <h1>{names.stock}</h1>
          <MarketDots />
          <div className="open-stock-in">
            <div>
              <p className="lead">I set out to predict whether the SENSEX would close higher the next day. The most useful thing I built was a test strict enough to tell me it didn’t work.</p>
              <p className="actions"><a className="btn dark" href="https://ai-sensex-predictor.vercel.app">Open the app</a><a className="btn quiet" href={`${site.github}/Stock-AI-Analyst`}>View the code</a></p>
            </div>
            <Facts items={[["My role", "Data, modelling, API and web app"], ["Built with", "scikit-learn, FastAPI, Next.js, TypeScript, GitHub Actions"], ["Status", "Deployed, with a public model card"]]} />
          </div>
        </header>
      }
      next={{ href: "/dawat", tone: "light", look: "on-butter", name: names.dawat, label: "Dawat" }}
    >
      <section className="locked on-burgundy" data-tone="dark">
        <h2>One locked year, opened once</h2>
        <div className="prose">
          <p>I had 6,631 trading days, from January 2000 to September 2026. The model learned only from the past, across 20 expanding windows. The final year stayed locked until the model, metrics and rules were frozen.</p>
          <p>On that year it was right 47.98% of the time, against 50.00% for always guessing the more common training outcome. In the project’s trading check, following it also lost more than simply holding the index.</p>
        </div>
        <Versus label="On the locked year the model was right 47.98% of the time. Always guessing the more common training outcome was right 50.00% of the time." max={50} rows={[{ value: 47.98, show: "47.98%", text: "My model, on the locked year", hot: true }, { value: 50, show: "50.00%", text: "Always guessing the more common training outcome" }]} />
      </section>
      <section className="plate on-ivory"><StockInterval /></section>
      <section className="card-shot on-butter">
        <div>
          <h2>The result is part of the product</h2>
          <p>The app has a public model card with the training period, the scores and the limits, in plain words. News sentiment failed its comparison test, so it stays out of the model and appears only as context.</p>
        </div>
        <img src="/img/sensex-model-card.webp" width={1184} height={712} loading="lazy" alt="Model card page of the live app, showing the evaluation results" />
      </section>
      <Chapter title="Testing it in public" look="on-ivory">
        <p>I built a scheduled GitHub Actions job to record each forecast before the market opens, in a log that is only ever added to. Early on, the data source reported a wrong closing price. I voided that forecast openly and added checks on closing prices before a new forecast is issued.</p>
      </Chapter>
      <Chapter title="What I took from it" look="on-lavender">
        <p>A very high score on daily market direction is usually a sign of leaked data. Deciding how to test before looking at results is what made this answer worth trusting.</p>
        <p className="note">Educational project, not investment advice.</p>
      </Chapter>
    </CaseStudy>
  );
}
