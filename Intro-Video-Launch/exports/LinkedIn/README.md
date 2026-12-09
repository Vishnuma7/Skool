# LinkedIn Promo Posts: ERP AI Agent Course

Four image posts promoting the paid ERP AI Agent course in the Agentic SCM Skool community ($49/month). Each one copies the layout of a LinkedIn post that went viral; only the words were changed.

**Rule for every post:** never say "free". The course is paid.

| Image | Reference it copies | Who posts it | Comment word |
|---|---|---|---|
| `Post_1_Video_Player` | "Complete Claude SCM Playbook" (PDF viewer) | Adithyan | ERP |
| `Post_2_Whats_Inside` | "Complete Claude Guide for HR" | a friend | COURSE |
| `Post_3_Eight_Books` | "Complete B2B Marketing Library" | a friend | ERP |
| `Post_4_Agent_Flow` | "Claude Motion Creative Director" | a friend | COURSE |

Friends post as if they built the course ("I built…").

## Re-render

The images are code: `ERP-Agent-Blueprint/_video/src/promo/` (`Post.tsx`, `Post2.tsx`, `Post3.tsx`, `Post4.tsx`). From `ERP-Agent-Blueprint/_video`:

```
npx remotion still src/promo/index.ts LinkedInPost  ../../Intro-Video-Launch/exports/LinkedIn/Post_1_Video_Player.png --scale=2
npx remotion still src/promo/index.ts LinkedInPost2 ../../Intro-Video-Launch/exports/LinkedIn/Post_2_Whats_Inside.png --scale=2
npx remotion still src/promo/index.ts LinkedInPost3 ../../Intro-Video-Launch/exports/LinkedIn/Post_3_Eight_Books.png --scale=2
npx remotion still src/promo/index.ts LinkedInPost4 ../../Intro-Video-Launch/exports/LinkedIn/Post_4_Agent_Flow.png --scale=2
```

Then make the JPG: `ffmpeg -y -i Post_N_….png -q:v 2 Post_N_….jpg`.
The first render after a code change sometimes fails; just run it again. Preview with `npx remotion studio src/promo/index.ts`.

---

## Captions

### Post 1: Video Player

```
I built the complete course (no-code) on building ERP-connected AI agents for supply chain in 2027.

Stop using AI as just a chatbot for supply chain questions.

Create dedicated AI agents for your own process flow.

They can read your ERP, check stock levels, draft purchase orders, track supplier risk, and write your weekly reports while you approve every step.

This complete course covers:

→ Why your ERP needs an AI agent
→ ERP basics with a real system (Odoo)
→ APIs explained like ordering at a restaurant
→ Databases without fear
→ Your no-code toolkit: n8n and your AI brain
→ Your first agent: reading live stock from the ERP
→ Drafting purchase orders with human approval
→ Supplier risk with weather and currency data
→ Memory, decision logs and the Monday report
→ Going live safely
→ Capstone: build your own agent
→ Templates and weekly live sessions

10 videos. 4 hours. 10 activities, 10 quizzes and 0 code.
```

### Post 2: What's Inside

```
I built The Complete ERP AI Agent Course for Supply Chain

With: 10 videos | 4 hours | 10 activities | 10 quizzes | 0 code

Comment "COURSE" to get the link 👇

This course shows supply chain teams how to build AI agents connected to their ERP, without writing code.

Inside:

→ Why your ERP needs an AI agent

→ ERP basics with a real system (Odoo)

→ APIs and databases without fear

→ Your no-code toolkit: n8n and AI

→ Live stock checks from the ERP

→ Purchase orders with human approval

→ Supplier risk with outside data

→ Going live safely and building your own agent

Every lesson comes with a hands-on activity and a quiz, so you finish with an agent you built yourself.

Comment "COURSE" to get the link 👇
```

### Post 3: Eight Books

```
I wanted AI agents that could actually work inside my ERP, not just answer questions.
So I Built The Complete ERP AI Agent Course!
Comment "ERP" for the link ↓

8 practical modules for supply chain:

→ Why Your ERP Needs an AI Agent
↳ Spot the manual work an agent can take off your plate.

→ ERP Basics with Odoo
↳ Learn how a real ERP stores stock, orders and suppliers.

→ APIs and Databases
↳ Understand how agents read and write business data, without fear.

→ No-Code Toolkit: n8n + AI
↳ Connect your ERP to an AI brain without writing code.

→ Live Stock Checks from the ERP
↳ Build your first agent that reads live stock levels.

→ Purchase Orders with Approval
↳ Let the agent draft POs while you approve every one.

→ Supplier Risk with Outside Data
↳ Flag supplier risks using weather and currency data.

→ Going Live + Capstone Agent
↳ Launch safely and build an agent for your own process.

+ 10 videos, 4 hours.
+ 10 hands-on activities and 10 quizzes.
+ Templates and weekly live sessions.

Comment "ERP" to get the link to the complete course 👇
```

### Post 4: Agent Flow

```
I Built An AI Agent That Works Inside My ERP.
And I turned it into a complete course 👇

The ERP AI Agent Supply Chain Course turns your daily ERP work into an agent you control, with no code.

It covers 8 parts:

→ Why your ERP needs an AI agent
→ ERP basics with a real system (Odoo)
→ APIs and databases without fear
→ Your no-code toolkit: n8n and AI
→ Live stock checks from the ERP
→ Purchase orders with human approval
→ Supplier risk with weather and currency data
→ Going live safely and building your own agent

You get 10 videos, 10 hands-on activities and 10 quizzes. Including examples of how to check live stock, draft purchase orders you approve, flag supplier risk and write the Monday report.

Comment "COURSE" to get the link 👇
```
