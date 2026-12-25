import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import DawatScene from "@/components/home/DawatScene";
import EmailButtons from "@/components/home/EmailButtons";
import HeroStage from "@/components/home/HeroStage";
import HowStack from "@/components/home/HowStack";
import Intro from "@/components/home/Intro";
import RipScene from "@/components/home/RipScene";
import SkillPit, { type SkillGroup } from "@/components/home/SkillPit";
import SmallWorks from "@/components/home/SmallWorks";
import StockScene from "@/components/home/StockScene";
import Timeline from "@/components/home/Timeline";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const person = {
  "@context": "https://schema.org", "@type": "Person", name: site.name, jobTitle: "AI/ML Engineer", url: site.url, email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" }, sameAs: [site.github, site.linkedin],
};

const skills: SkillGroup[] = [
  { name: "Machine learning", items: ["scikit-learn", "PyTorch", "YOLO", "OpenCV", "ONNX", "sentence embeddings", "time-series validation", "probability calibration"] },
  { name: "Backend and data", items: ["Python", "FastAPI", "SQL", "PostgreSQL", "Supabase", "Redis", "Go", "PHP with Laravel", "pandas", "NumPy"] },
  { name: "Apps", items: ["React Native with Expo", "Next.js", "TypeScript", "Streamlit"] },
  { name: "Shipping", items: ["Docker", "Git", "GitHub Actions", "Render", "Vercel", "Netlify", "AI coding tools (Claude Code and Codex)"] },
];
const listed = (items: string[]) => items.map((s, i) => (i && i === items.length - 1 && s.startsWith("AI ") ? `and ${s}` : s)).join(", ");

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      <Intro />
      <HeroStage />

      <section className="facts" data-tone="dark" data-nav="" aria-label="Availability">
        <dl>
          <div><dt>Looking for</dt><dd>AI/ML engineer and forward deployed engineer roles</dd></div>
          <div><dt>Where</dt><dd>Remote, or on site with relocation</dd></div>
          <div><dt>Start</dt><dd>Immediately, or within 15 to 30 days</dd></div>
        </dl>
      </section>

      <section id="work" data-nav="Work" aria-labelledby="work-title">
        <h2 id="work-title" className="sr">Work</h2>
        <DawatScene />

        <RipScene code={`${site.github}/ripwatch`} />
        <StockScene />
      </section>

      <section className="small" data-tone="light" data-nav="Work" aria-labelledby="w4">
        <h2 id="w4">Smaller projects</h2>
        <SmallWorks items={[
          { name: "Manual search by meaning", text: "Ask a car manual a question in plain English. Sentence embeddings and cosine similarity find the right section, with no LLM involved.", links: [["Demo", "https://text-embed.streamlit.app/"], ["Code", `${site.github}/Text-Embedding`]] },
          { name: "Image question answering", text: "Upload a picture and ask about it. Built on Google Gemini Vision with a Streamlit interface.", links: [["Demo", "https://imganalyzer.streamlit.app/"]] },
          { name: "Loan eligibility predictor", text: "Enter an applicant’s details and get a predicted decision from a trained classifier.", links: [["Demo", "https://loan-predict-app.streamlit.app/"]] },
        ]} />
        <p className="note">These demos sleep on free hosting. If one is asleep, press its wake button and give it a minute.</p>
      </section>

      <HowStack />

      <section className="exp" id="experience" data-tone="light" data-nav="Experience" aria-labelledby="exp">
        <h2 id="exp">Experience</h2>
        <Timeline jobs={[
          { role: "Software Development Engineer Intern", where: "Rival.io, remote", text: "Contributed to building the company’s product, working with Docker and Redis." },
          { role: "Software Backend Developer", where: "Routa Digital India, Noida", when: "2024 to 2025", text: "Built and maintained Laravel backends, customised OpenCart stores, integrated APIs and added front-end features in JavaScript." },
          { role: "Data science training", where: "Naresh i Technologies", when: "from 2025", text: "Python, statistics, machine learning and SQL, with projects in data cleaning, analysis and visualisation." },
          { role: "B.Tech, Computer Science and Engineering", where: "KMC Language University, Lucknow", when: "2021 to 2025", text: "Data structures, algorithms, databases and mathematics, with a focus on data science and AI." },
        ]} />
      </section>

      <section className="skl" id="skills" data-tone="light" data-nav="Skills" aria-labelledby="ski">
        <h2 id="ski">What I work with</h2>
        <SkillPit groups={skills} />
        <dl>{skills.map((g, i) => <div key={g.name}><dt className={`k${i}`}>{g.name}</dt><dd>{listed(g.items)}</dd></div>)}</dl>
      </section>

      <section className="contact" id="contact" data-tone="dark" data-nav="Contact" aria-labelledby="con">
        <h2 id="con"><span>Let’s build</span> <span>something</span></h2>
        <div className="contact-in">
          <div>
            <p className="lead">Hiring, or stuck on a problem? Tell me about it. I speak English and Hindi, and I’m comfortable with working US hours.</p>
            <EmailButtons />
            {site.resume && <p className="actions"><a className="btn" href={site.resume} download>Download my resume</a></p>}
            <address>
              <a href={`tel:${site.phone.replaceAll(" ", "")}`}>{site.phone}</a>
              <a href={site.linkedin}>linkedin.com/in/saif-ibrahim-tech</a>
              <a href={site.github}>github.com/TheSaifHub</a>
            </address>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
