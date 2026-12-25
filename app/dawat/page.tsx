import type { Metadata } from "next";
import CaseStudy, { Chapter, Facts, names } from "@/components/CaseStudy";
import Film from "@/components/Film";

export const metadata: Metadata = {
  title: "Dawat, a food ordering app you talk to",
  description: "Case study of Dawat, a showcase food ordering app for Hyderabad where a chat assistant plans the order and waits for a yes.",
  alternates: { canonical: "/dawat/" },
};

export default function Page() {
  return (
    <CaseStudy
      opening={
        <header className="open-dawat" data-tone="light">
          <h1>{names.dawat}</h1>
          <div className="open-dawat-in">
            <Film phone src="/video/dawat.mp4" poster="/img/dawat-poster.webp" label="47-second captioned demo of Dawat: ordering biryani and dessert from two restaurants by chat" />
            <div className="open-words">
              <p className="lead">Food apps make you scroll, filter and compare. Dawat lets you say what you want, then does the searching for you.</p>
              <p className="actions"><a className="btn dark" href="https://dawat.expo.app">Open the app</a></p>
              <Facts items={[["My role", "Everything: product, app, backend and assistant"], ["Built with", "React Native (Expo), FastAPI, PostgreSQL, Supabase"], ["Status", "Live showcase on Android and the web"]]} />
            </div>
          </div>
        </header>
      }
      next={{ href: "/ripwatch", tone: "dark", look: "on-burgundy", name: names.rip, label: "RipWatch" }}
    >
      <Chapter title="An assistant that asks first" look="on-ivory">
        <p>An assistant that can spend money needs a hard stop. Dawat’s assistant can search, suggest dishes, fill the cart and pay from the wallet, but it always shows the full bill and waits for the user’s yes.</p>
        <p>The AI’s job is to understand the request. Prices, delivery and tax are checked by ordinary code before the bill is shown.</p>
        <p>It works in English, Hinglish and Telugu, because that is how people in Hyderabad really order. One order can cover several restaurants with a single payment.</p>
      </Chapter>
      <section className="around on-burgundy" data-tone="dark">
        <div className="phones">
          <img src="/img/dawat-menu.webp" width={750} height={1450} loading="lazy" alt="Dawat restaurant menu with veg, spice level and price for each biryani" />
          <img src="/img/dawat-home.webp" width={776} height={1548} loading="lazy" alt="Dawat home screen for Banjara Hills" />
        </div>
        <div>
          <h2>Around the chat, a complete app</h2>
          <ul className="lines">
            <li>Restaurant search, with vegetarian and cuisine filters and a spice level on each dish</li>
            <li>Email login with a one-time code</li>
            <li>A wallet with top-ups, payments and refunds</li>
            <li>Card and UPI checkout through Razorpay in test mode</li>
            <li>Live order tracking and dish ratings</li>
          </ul>
        </div>
      </section>
      <Chapter title="What is real and what is simulated" look="on-lavender">
        <p>Restaurant names and locations are real and come from OpenStreetMap, more than 1,100 of them. Menus, prices, orders and payments are simulated, no food is delivered and no money is charged. The app says this on its first screen.</p>
        <p>The backend runs on a free server that sleeps when idle, so the first load can take about a minute. The app explains the wait and retries by itself.</p>
      </Chapter>
      <Chapter title="What comes next" look="on-ivory">
        <p>Voice ordering, more Indian languages and meal planning.</p>
      </Chapter>
    </CaseStudy>
  );
}
