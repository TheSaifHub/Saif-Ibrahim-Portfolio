# Saif Ibrahim, portfolio

Next.js (App Router), React, TypeScript, GSAP, Lenis, three.js and matter-js. It builds to a fully static site.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in /out
```

## Where things are

- `app/page.tsx`: homepage. Case studies are in `app/dawat`, `app/ripwatch` and `app/stock-ai-analyst`
- `components/home/HeroStage.tsx`: the hero and the statement it shrinks into. `HeroDots.tsx` draws the dots (three.js)
- `components/home/DawatScene.tsx`: the pinned Dawat scene
- `components/home/RipScene.tsx`, `StockScene.tsx`: the pinned RipWatch and Stock AI Analyst scenes
- `components/home/SmallWorks.tsx`, `HowStack.tsx`, `Timeline.tsx`: smaller projects, how I work, experience
- `components/home/SkillPit.tsx`: the falling skill tags (matter-js), adapted from React Bits
- `components/home/EmailButtons.tsx`: the email and copy buttons. `components/Magnet.tsx` is adapted from React Bits
- `components/home/Intro.tsx`: the name shown once per session. The script that switches it on is in `app/layout.tsx`
- `components/CaseStudy.tsx`: the shared parts of the case studies
- `components/Nav.tsx`: the floating pill and the phone menu
- `components/ScrollReveal.tsx`: adapted from React Bits
- `lib/motion.ts`: GSAP setup and scroll helpers. `LITE` is the width below which phones get lighter effects
- `lib/turns.ts`: lets only one canvas, video or physics scene run at a time
- `components/Film.tsx`: project video player
- `components/MarketDots.tsx`: interactive SENSEX chart
- `lib/site.ts`: email, phone, profile links and the resume link
- `app/globals.css`: all styles, with the colours at the top
- `public/video`, `public/img`: videos and images

## Add your resume

Save the PDF in `public`, for example `public/saif-ibrahim-resume.pdf`, then set `resume: "/saif-ibrahim-resume.pdf"` in `lib/site.ts`. The download button appears by itself.

## Deploy

Netlify reads `netlify.toml`: build command `npm run build`, publish folder `out`. The contact form uses Netlify Forms and is registered by `public/__forms.html`.

Fonts: Gasoek One and Schibsted Grotesk, SIL Open Font License, both included in `app/fonts`.

## Your portrait

The untouched original is in `source-images`, which is not published or committed. The site uses the transparent cutouts `public/img/saif-portrait-*.webp`.
