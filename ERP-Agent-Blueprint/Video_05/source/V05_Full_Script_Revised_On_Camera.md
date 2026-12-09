# Video 5: Your No-Code Toolkit: Setting Up n8n and Your AI Brain
**Course:** The ERP Agent Blueprint | **Length:** 24 min | **Level:** Beginner

**Learning objectives:**
- Create a free n8n Cloud trial account and find your way around the canvas: trigger, nodes, connections and executions
- Get an API key for your AI brain (Claude from platform.claude.com, or OpenAI) and set a monthly spending limit
- Store every key safely in n8n Credentials, and know the three places a key must never go
- Explain AI costs in plain numbers: tokens, cents per run, and a monthly estimate
- Build and run a "hello world" workflow (Manual Trigger → AI Agent → a friendly supplier follow-up email), and save your Odoo credential so Stocky can read the ERP in the next video

**Before recording, prepare:**
- A fresh browser profile (no saved logins) so the sign-up screens look exactly like a learner's
- Tabs open: n8n.io, platform.claude.com, platform.openai.com (for the side note only), your Odoo trial (for example `https://brightleaf-supplies.odoo.com`)
- The Odoo trial from Video 2 with the 10 BrightLeaf products loaded, logged in as the admin user
- A notepad window off-screen for the API key demo. Use a throwaway key on camera and **delete it right after recording**. Blur every key in the edit.
- The prompt text for the hello world workflow ready to paste (it's in the script below)

**Resources for this video:**
- Activity: `V05_Activity_Toolkit_Setup.xlsx` (Setup Checklist, Credentials Safety Log, Cost Estimator)
- Quiz: `V05_Quiz.docx`

---

## [ON CAMERA] Intro: The Intern Needs a Desk (00:00–02:00)

It's Monday morning at BrightLeaf Supplies in Columbus, Ohio. It's 8:10.

Sarah has a coffee in one hand and a spreadsheet in the other. She's chasing three suppliers, Mr. Harrison needs the stock report by eleven, and Tom from the warehouse has just told her that the pallet jack wheels are running low. Again.

And if you've been following the course, this probably sounds familiar.

Over the last four videos, we've been building up the knowledge Sarah needs. We've looked at what an ERP does, how APIs connect different systems, and why clean, organised data matters.

But knowing all of that doesn't automatically save Sarah those twelve hours a week. To make a difference, we need to start building something.

And that's what we're doing today.

Remember the way we've described an AI agent throughout this course? Think of it as a new intern. It can read information, think through a task, use tools and take action, but it still needs clear instructions and the right level of supervision.

Before that intern can do any work, we need to set a few things up.

It needs a desk where it can do its work. It needs a brain. And it needs the right keys to access the systems it's allowed to use.

That's exactly what we'll set up today.

The desk is n8n. That's where we'll build Stocky, connecting each step together like a recipe.

The brain will be Claude, although you can use ChatGPT if you prefer.

And those keys? They're API keys. We'll create them and store them safely, so our workflows can use them without exposing them.

By the end of this video, we'll have a simple working example. You'll press one button, and an AI will write a polite follow-up email to a supplier in Shenzhen in about four seconds, for less than one cent.

That's our first "hello world" workflow.

We'll also prepare the Odoo connection, so in the next video Stocky can actually enter the ERP and read the stock information.

If you've never used n8n or API keys before, don't worry. We'll go through it one step at a time. And nothing we're doing today will change or break your ERP.

Let's set up our desk.

---

## [SCREEN RECORDING] Create Your n8n Cloud Account (02:00–04:00)

**SHOW:** Browser at n8n.io. Cursor hovers on the "Get started for free" button at the top right.

**SAY:** This is n8n. People pronounce it "n-eight-n". The name is short for "nodemation", which tells you what it does: it automates work using little building blocks called nodes. We'll come back to nodes in a minute. First, let's get you an account. Click "Get started for free".

**ON-SCREEN TEXT:** n8n = your workflow builder. Free trial, no credit card needed.

**SHOW:** The sign-up form: first name, last name, email, password. Fill in "Sarah", "Mitchell", a work email, and a password.

**SAY:** Type your work email and click Continue. I'm signing up as Sarah. Use an email you actually check, because n8n will send you a confirmation link. The cloud trial is free for fourteen days and you don't need a credit card to start.

**SHOW:** The "Choose your account name" screen. Type `brightleaf` and the address preview shows `brightleaf.app.n8n.cloud`.

**SAY:** Now n8n asks for an account name. This becomes your personal web address. I'll type "brightleaf", so my n8n lives at brightleaf dot app dot n8n dot cloud. Pick your company name or your own name. Write that address down, because it's where you'll log in from now on.

**SHOW:** The short onboarding questions (role, company size, what you want to automate). Pick "Operations" and "Supply chain / inventory".

**SAY:** n8n asks a few questions about you. There are no wrong answers here. I'll pick Operations. Then click through.

> PRO TIP: You may read online that you can "self-host" n8n on your own server. That's optional, and you do NOT need it for this course. The cloud version does everything we need, and someone else keeps it running.

**SHOW:** The confirmation email in the inbox, click "Confirm email", then the n8n Overview page loads with the "Create Workflow" button at the top right and an empty list.

**SAY:** Check your inbox, click the confirmation link, and you land here, on the Overview page. Think of this as your kitchen. It's empty right now. Over the next few videos, this list will fill up with recipe cards: Stocky reading stock, Stocky drafting purchase orders, Stocky sending the Monday report. And just so you know, there are other tools that do a similar job, Make.com is a popular one, but we'll use n8n because its AI Agent building block is the friendliest for beginners.

---

## [SCREEN RECORDING] A Tour of the Canvas: Trigger, Nodes, Connections, Executions (04:00–07:45)

**SHOW:** Click "Create Workflow". The empty canvas appears with a dotted grid and a big "+" box labelled "Add first step".

**SAY:** Click "Create Workflow". This dotted grid is called the canvas. It's a blank recipe card. Every workflow you build will read from left to right, like a sentence. Step one, step two, step three.

**SHOW:** Click the workflow name at the top left ("My workflow") and rename it to `V05 Hello World`.

**SAY:** First habit: name your workflow. Click "My workflow" at the top left and call it "V05 Hello World". In six months you'll have twenty of these, and "My workflow 7" won't help anyone.

**SHOW:** Click "Add first step". The nodes panel slides in from the right with a list of triggers: "Trigger manually", "On a schedule", "On webhook call", "On chat message", "On app event".

**SAY:** Now click "Add first step". Look at the list. Every one of these is a **trigger**. A trigger is the doorbell that starts the recipe. Nothing happens in n8n until a doorbell rings. "Trigger manually" means you press a button. "On a schedule" means a clock rings it, say, every morning at seven. "On chat message" means someone types a question, which is exactly how we'll talk to Stocky next video. And "On webhook call" is a doorbell that another app can press.

**ON-SCREEN TEXT:** Trigger = the doorbell that starts the recipe.

**SHOW:** Click "Trigger manually". A node appears on the canvas: "When clicking 'Execute workflow'".

**SAY:** Let's pick "Trigger manually". See this box? That's a **node**. One node is one step, one Lego block on the recipe card. This one says "When clicking Execute workflow". Simple: when I press the button, start.

**SHOW:** Hover over the small "+" on the right side of the node, click it. The nodes panel opens again, this time showing categories: "AI", "Action in an app", "Data transformation", "Flow", "Core". Type "odoo" in the search box to show the Odoo node exists, then "gmail", then "google sheets". Then press Escape.

**SAY:** Every node has a little plus on its right side. Click it, and you can add the next step. Look at the search box. Type "odoo". There it is, a ready-made Odoo block. Type "gmail". There's Gmail. "Google Sheets". There's your database from Video 4. These are the doors Stocky will walk through. Hundreds of apps, already built, no code. I'll press Escape for now.

**SHOW:** Slowly point at the line between two nodes (use a sample with Manual Trigger → "No Operation, do nothing" node, added by searching "No Operation").

**SAY:** When two nodes are joined, you get a line between them. That's a **connection**. It's the arrow on the recipe card that says "and then". Information flows along this line, from left to right. If two nodes are not connected, they don't talk to each other. A very common beginner mistake is building a beautiful node and forgetting to connect it.

**SHOW:** Click the "Execute workflow" button next to the trigger. Both nodes get a green tick, and a small label "1 item" appears on the connection.

**SAY:** Now the Execute workflow button, right next to the trigger. Click it. Green ticks. That means each step ran successfully. And see "1 item" on the line? That's n8n telling you one piece of information travelled down the connection. Later, when Stocky reads ten products from Odoo, this will say "10 items".

**SHOW:** Click the "Executions" tab at the top centre, next to "Editor". A list shows one execution with a green "Success" label, the date and the run time in milliseconds.

**SAY:** Last stop on the tour. At the top, next to "Editor", there's a tab called "Executions". This is your logbook. Every time a workflow runs, n8n writes it down here: when it ran, how long it took, and whether it succeeded or failed. When something goes wrong at two in the morning, this is where you look first. It's like the CCTV footage of your recipe card.

**ON-SCREEN TEXT:** Trigger = doorbell | Node = one step | Connection = "and then" | Execution = one run, saved in the logbook

> PAUSE & THINK: Think of one task you do every week. What would ring the doorbell, and what would the first two steps be? For example: "Every Monday at 8 (trigger) → read stock from the ERP (node 1) → email the low items to Tom (node 2)."

**SHOW:** Back to "Editor", delete the "No Operation" node (select it and press Delete). Press Cmd+S / Ctrl+S.

**SAY:** I'll delete that test node, keep the manual trigger, and save with Control S, or Command S on a Mac. Now let's give our intern a brain. But first, a quick story about keys.

---

## [ON CAMERA] Real-World Story: The Key on the Noticeboard (07:45–09:45)

Before we go and create our AI key, I want to explain something important: why do we need to be so careful with these keys?

Imagine a distribution company with a locked warehouse cage. That's where they keep expensive stock like power tools and batteries.

Now, someone decides to make life easier for the team. They take a copy of the master key and hang it on a hook next to the shift noticeboard.

Convenient, right? Anyone working that shift can get in without having to ask for the key.

But a few months later, the stock count comes back. Eleven batteries are missing.

And nobody can work out who took them, because everyone had access to the same key.

That's the problem with API keys too.

Remember our hotel key-card example from Video 3? An API key works in a similar way. It gives access to specific systems and can be cancelled, but while it's active, anyone who gets hold of it can use it.

If someone gets your Claude key, they can make AI requests and those requests can end up on your bill.

If they get your Odoo key, they may be able to access your stock, suppliers and pricing information, depending on the permissions attached to it.

So there are three places where you should never put an API key.

First, don't paste it into a chat. Not ChatGPT, not Claude, not WhatsApp or Slack, and not even a message to someone claiming to be from IT.

Second, don't put it in a spreadsheet or shared document. That includes the Google Sheet we created in Video 4.

And third, don't send it in an email or leave it visible in a screenshot.

So where should it go?

In our setup, it goes into n8n Credentials. Think of that as the locked key cabinet. n8n stores the credential securely, and your workflows can use it without displaying the actual key every time.

And if a key does get exposed, don't panic. Revoke it and create a new one. That's much better than leaving a key out in the open and hoping nobody finds it.

Alright, let's go and create our first one.

---

## [SCREEN RECORDING] Get Your AI Brain's Key and Set a Spending Limit (09:45–12:15)

**SHOW:** Browser at platform.claude.com. The sign-in page with "Continue with Google" and "Continue with email".

**SAY:** Our intern's brain will be Claude, made by a company called Anthropic. Claude is what we call an LLM, a large language model. In plain English: the intern's brain. Go to platform dot claude dot com. This is the Claude Console. It is NOT the normal Claude chat website. It's the developer side, where you get keys and pay for usage. Sign in with Google or with your email.

> BEGINNER MISTAKE: "But I already pay for Claude Pro, or ChatGPT Plus!" That subscription is for chatting on the website. It does NOT include API usage. The API is billed separately, pay-as-you-go, and the good news is that our usage is tiny.

**SHOW:** The first-time setup asks for an organisation name. Type `BrightLeaf Supplies`. Then the dashboard loads.

**SAY:** The first time, it asks how you'll use the Claude API. Pick Individual if it's just you, or Organization if your team will share keys and billing. Then add your name, or your company's name.

**SHOW:** Click "Settings" in the left menu, then "Billing". Click "Buy credits", choose the minimum amount (5 USD), enter card details (blurred), and make sure "Auto reload" stays OFF.

**SAY:** Before we make a key, let's add a little money. On the Buy credits page, I pick five dollars, the smallest amount. You'll also see an option called auto reload. Leave it OFF. Later, under Spending and usage, then Billing, you can check it: auto reload is off, so when the five dollars is used up, Claude simply stops. No surprises. Five dollars will comfortably carry you through the exercises in this course.

**SHOW:** Click "Limits" in the Settings menu. Show the monthly spend limit field. Set it to `10` USD. Show the "Email notification" threshold and set it to `5` USD.

**SAY:** Next, still in Spending and usage, open Spend limits. Here you can set a monthly spending limit, and an email alert before you reach it. I'll set the limit to ten dollars a month and an alert at five. This is your safety rail. Even if you build a workflow with a mistake that runs in a loop all night, it can't cost more than this number.

**ON-SCREEN TEXT:** Safety rail: prepaid credits + auto reload OFF + monthly limit + email alert

**SHOW:** Click "API Keys" in the left menu, then "Create Key". A dialog asks for a name. Type `n8n-stocky-brightleaf`. Click "Add". The key appears, starting with `sk-ant-...` (blurred).

**SAY:** Now the key itself. Click Keys, then Create key. Claude first asks where your code runs. n8n is a tool that needs a key, so pick "Somewhere else". Give the key a name that tells future-you where it's used. I'll call it "n8n stocky brightleaf". New keys expire after thirty days unless you change it, so note the date. Click Create key. And here's your key. It starts with "sk-ant". Read this message: you won't be able to view it again. If you close this window without copying it, it's gone, and you simply make a new one.

**SHOW:** Click the copy icon. Do NOT paste it anywhere yet. Switch straight to the n8n tab.

**SAY:** Click Copy key. Now, don't paste it into a notepad, don't email it to yourself. We go straight to n8n and put it in the locked cabinet.

> PRO TIP: Prefer ChatGPT? The steps are almost identical. Go to platform.openai.com, open "API keys", click "Create new secret key", and set a monthly budget under "Limits". In n8n you'd then pick "OpenAI Chat Model" instead of "Anthropic Chat Model". Everything else in this course works the same.

---

## [SCREEN RECORDING] Store the Key Safely in n8n Credentials (12:15–13:30)

**SHOW:** In n8n, go to the Overview page and click the "Credentials" tab. Then click the small arrow next to "Create Workflow" and choose "Create Credential".

**SAY:** Back in n8n, on the Overview page, click the "Credentials" tab. This is the locked key cabinet. Now click "Create credential".

**SHOW:** A search box appears. Type `Anthropic` and select "Anthropic". Click "Continue". The credential form shows an "API Key" field.

**SAY:** Search for "Anthropic", select it, and click "Continue". The field that matters is API Key. Paste your key here.

**SHOW:** Paste the key (the field shows dots). Click the credential name at the top ("Anthropic account") and rename it to `Anthropic – BrightLeaf`. Click "Save". A green banner appears: "Connection tested successfully".

**SAY:** Let's also rename it. Click the name at the top and call it "Anthropic, BrightLeaf". Now click "Save". n8n tests the key straight away, and we get a green message: "Connection tested successfully". That means the key works, and it's now stored encrypted inside n8n.

**SHOW:** Close the dialog, then reopen the credential. The API Key field shows only dots, not the key.

**SAY:** Watch this. If I open it again, I can't see the key. Only dots. That's the whole point. From now on, any workflow can use "Anthropic, BrightLeaf", but nobody can read the key, not even me. If you ever need it again, you don't copy it from here. You create a new one in the Claude Console.

**ON-SCREEN TEXT:** Keys live in n8n Credentials. In your notes, write WHERE a key lives, never the key itself.

> BEGINNER MISTAKE: Keeping a "keys.txt" file on the desktop "just in case". That file is the key on the noticeboard. In today's activity you'll build a Credentials Safety Log that records where each key lives and when to renew it, without ever storing the key itself.

---

## [ON CAMERA] What Does This Actually Cost? (13:30–15:30)

Before we build our first AI workflow, let's talk about something practical: how much is all of this actually going to cost?

I know that's probably one of the first questions on your mind. You don't want to build something useful and then discover that every time you run it, you're quietly spending a fortune.

The good news is that AI usage is measured in tokens, and for the kind of tasks we're doing here, the cost can be surprisingly small.

A token is basically a small piece of a word. As a rough rule of thumb, one thousand tokens is around seven hundred and fifty words. You pay for the information you send to the AI, and for the response it generates.

At the time this script was prepared, Claude Sonnet costs around two dollars per million input tokens and ten dollars per million output tokens. A million tokens is roughly the length of eight thick novels.

Of course, prices can change, so check the current pricing page before you use a model. But let's look at what that means for our example.

The supplier follow-up email we're about to build uses roughly 350 input tokens and 200 output tokens. That comes to around three-tenths of a cent for one email.

So, at that rate, you could generate about three hundred supplier emails for one dollar.

Now, when Stocky starts reading information from Odoo in the next video, the cost per question will be higher because we're also sending stock data to the model.

For our estimate, think around two to four cents per question. Let's use three cents.

If Sarah asks Stocky twenty questions a day, over twenty-two working days, that's 440 questions in a month.

At three cents each, we're looking at about thirteen dollars a month.

Now compare that with the time Sarah currently spends copying numbers into spreadsheets. She's spending around twelve hours a week on that kind of work.

Even if Stocky saves her just four hours a week, that thirteen dollars starts to look very reasonable.

And you don't always need the most powerful model, either. Claude Haiku is smaller and faster, and costs a fraction of Sonnet. It's a good option for simpler tasks, like formatting emails.

**ON-SCREEN TEXT (edit):** Claude Haiku costs about 1/20 of Sonnet ($0.10 in / $0.50 out per million tokens)

You'll find a Cost Estimator in the activity workbook. You can enter your own usage numbers and compare the estimated costs of the different models.

And remember the spending controls we just set up: prepaid credits, auto reload turned off, a monthly limit and an email alert.

So you can experiment, see what works, and keep the spending under control.

---

## [SCREEN RECORDING] Hello World: Your First AI Workflow (15:30–19:45)

**SHOW:** Open the "V05 Hello World" workflow. The manual trigger is on the canvas. Click the "+" on its right, search `AI Agent`, and select "AI Agent".

**SAY:** Time for the fun part. Open "V05 Hello World". Click the plus next to the manual trigger, search for "AI Agent", and select it. This is the most important building block in the whole course. This node IS the intern. It can think, and later it can use tools.

**SHOW:** The AI Agent settings panel opens. "Source for Prompt (User Message)" is set to "Connected Chat Trigger Node". Change it to "Define below".

**SAY:** The settings panel opens. The first setting is "Source for Prompt". That's a fancy way of asking, "Where does the instruction come from?" Next video, the instruction will come from a chat window. Today, we'll type it right here, so change it to "Define below".

**SHOW:** Paste this into the "Prompt (User Message)" box:

```
Write a short, friendly follow-up email to our supplier Global Lift Parts in Shenzhen.
Facts:
- Purchase order: P00027
- Item: BL-1005 Pallet Jack Wheels (set), quantity 40
- Expected delivery date was 3 days ago and we have not received any shipping update
- Our stock is down to 18 sets and our reorder point is 25
Ask for the tracking number and a confirmed new delivery date by Friday.
Sign it as: Sarah Mitchell, Procurement & Inventory Manager, BrightLeaf Supplies, Columbus, Ohio.
```

**SAY:** Here's the instruction. Notice how I wrote it. I didn't just say "write an email to a supplier". I gave the facts like a good manager briefing an intern: the PO number, P zero zero zero two seven. The item, BL-1005, pallet jack wheels, forty sets. The fact that it's three days late. Our stock: eighteen sets against a reorder point of twenty-five. And exactly what I want back: a tracking number and a new date by Friday. The more specific your brief, the better the intern's work.

**SHOW:** Scroll down to "Options", click "Add Option", choose "System Message". Replace the default text with:

```
You are Stocky, the procurement assistant at BrightLeaf Supplies, an industrial and packaging supplies distributor in Columbus, Ohio, USA.
You write clear, polite, professional emails to suppliers.
Keep every email under 120 words, include a subject line, and never invent facts that are not in the request.
```

**SAY:** Now scroll down to "Options", click "Add Option" and choose "System Message". The system message is the intern's job description. It stays the same every time, while the user message changes. I'm telling it who it is, Stocky, BrightLeaf's procurement assistant. How to write: polite and professional. And one golden rule: never invent facts. Keep that rule in mind. It becomes very important next video.

**ON-SCREEN TEXT:** System message = the job description (stays the same). User message = today's task (changes every time).

**SHOW:** Close the panel. Under the AI Agent node, point at the three small connectors: "Chat Model", "Memory", "Tool". Click the "+" under "Chat Model".

**SAY:** Close the panel and look underneath the AI Agent node. Three little plugs: Chat Model, Memory and Tool. The chat model is the brain. Memory lets it remember a conversation. Tools are its hands, like the Odoo door. Today, we only need the brain. Click the plus under "Chat Model".

**SHOW:** Choose "Anthropic Chat Model". In the "Credential to connect with" dropdown, select `Anthropic – BrightLeaf`. In the "Model" dropdown, select the newest Claude Sonnet model in the list.

**SAY:** Pick "Anthropic Chat Model". In "Credential to connect with", choose the credential we just saved, "Anthropic, BrightLeaf". See? We never touch the key again. Then, in "Model", choose the newest Claude Sonnet you see in the list. Model names get updated every few months, so your list might look a little different from mine. Sonnet is the all-rounder: smart and affordable.

**SHOW:** The canvas now shows: Manual Trigger → AI Agent, with the Anthropic Chat Model hanging underneath. Click "Execute workflow". The AI Agent node spins for about 4 seconds, then shows a green tick.

**SAY:** Here's our recipe card. The doorbell, the intern, and the intern's brain. Moment of truth. Click "Execute workflow".

**SHOW:** Double-click the AI Agent node. The output panel on the right shows the "output" field with the email:

```
Subject: Follow-up on PO P00027 – BL-1005 Pallet Jack Wheels

Dear Global Lift Parts team,

I hope you are well. I'm following up on our purchase order P00027 for 40 sets of
Pallet Jack Wheels (BL-1005). The expected delivery date passed three days ago,
and we have not yet received a shipping update.

Our stock is now down to 18 sets, below our reorder point of 25, so this order is
becoming urgent for us.

Could you please share the tracking number and confirm a new delivery date by Friday?

Thank you for your help.

Best regards,
Sarah Mitchell
Procurement & Inventory Manager
BrightLeaf Supplies, Columbus, Ohio
```

**SAY:** Let's open the AI Agent node and look at the output. Read that. A subject line with the PO number. Polite. It explains why it's urgent, using our real numbers, eighteen against twenty-five. It asks for exactly two things. And it's signed properly. That took about four seconds and cost about a third of a cent. Sarah used to spend ten minutes on emails like this, several times a day.

**ON-SCREEN TEXT:** ~4 seconds | ~$0.003 | 0 lines of code

**SHOW:** Click the "Executions" tab. The new run is at the top with a green "Success" label. Click into it to show the same canvas, frozen, with the output.

**SAY:** And check the logbook. Executions tab. There's our run, saved, with the exact output. Nothing gets lost.

> PAUSE & THINK: Change ONE fact in the prompt, for example make the delay 10 days instead of 3, or change the supplier to Gulf Lubricants in Dubai and the item to BL-1007 Hydraulic Oil. Run it again. How did the tone of the email change?

**SAY:** Try that challenge yourself. When I changed the delay to ten days, the email got noticeably firmer. The subject line now says "Delivery Update Needed", the order became "urgent", and it thanked them for their prompt attention. Same recipe card, different facts, different email. That's the power of a good instruction. Now, one more key before we finish: the key to Odoo.

---

## [SCREEN RECORDING] Get Your Odoo API Key and Save the Odoo Credential (19:45–22:30)

**SHOW:** Switch to the Odoo tab (`brightleaf-supplies.odoo.com`). Open the main menu and click "Settings". Scroll to the very bottom to the "Developer Tools" section and click "Activate the developer mode". The page reloads with a small bug icon in the top bar.

**SAY:** Over to Odoo, our central filing cabinet. Odoo needs its own key card too. In some versions, the key menu is hidden until you switch on developer mode. Don't let the name scare you. It changes no data, it just shows a few extra menus. Go to Settings, scroll all the way to the bottom, and click "Activate the developer mode". The page reloads, and you'll see a little bug icon at the top. That's how you know it's on.

**SHOW:** In Settings, click "Users & Companies" in the top menu, then "Users". Click your own user (for example "Sarah Mitchell" or "Administrator"). Open "My Preferences" from your avatar, then the "Security" tab. Click "Create API Key".

**SAY:** Now click your profile picture in the top right, then "My Preferences". You've seen this screen before, in Video 3. Open the tab called "Security". And there's the button: "Create API Key". Click it.

**SHOW:** A "Access Control" pop-up asks for your password. Enter it and click "Confirm Password". Then a "New API Key" dialog asks for a description. Type `n8n Stocky`. If a duration option appears, choose the longest one your plan allows for the course (for example 3 months) and note the date. Click "Create Key". A key appears with the warning that it won't be shown again.

**SAY:** Odoo asks for your password first, to be sure it's really you. Then give the key a name. I'll write "n8n Stocky". Leave Scope on RPC, that's how n8n talks to Odoo. For Expires, pick a sensible length. I'll choose one year, so it lasts the whole course, and I'll write the expiry date in my Credentials Safety Log. Click "Create Key". Same rule as before: Odoo shows this key once. Copy it, and go straight to n8n.

> BEGINNER MISTAKE: Odoo asks for a password you don't remember setting. If you created your trial by signing in with your Odoo.com account, use that same Odoo.com password.

**SHOW:** In n8n, Overview → "Create Credential" → search `Odoo` → select "Odoo API" → "Continue". The form shows four fields: "Site URL", "Username", "Password or API Key", "Database Name".

**SAY:** Back in n8n: "Create credential", search "Odoo", and select "Odoo API". This one has four fields. Think of it as a delivery address with four lines. Get any line wrong, and the waiter can't find the kitchen. You may also see a yellow note saying Odoo will retire this connection method in 2027. It works fine for this course, so carry on.

**SHOW:** Fill in, one field at a time, highlighting each:
- Site URL: `https://brightleaf-supplies.odoo.com`
- Username: the email you log in to Odoo with, for example `sarah.mitchell@brightleafsupplies.com`
- Password or API Key: paste the Odoo API key
- Database Name: `brightleaf-supplies`

**SAY:** Line one, Site URL. That's the address in your browser bar, starting with https and ending with dot odoo dot com, with nothing after it. Line two, Username. That's the email you log in to Odoo with. Line three, Password or API Key. Paste the key we just generated, not your password. Line four, Database Name. On Odoo Online, this is usually the first part of your web address. My address is brightleaf-supplies dot odoo dot com, so my database is called "brightleaf-supplies".

> PRO TIP: Not sure about your database name? Log in at odoo.com, open "My Databases", and you'll see the exact name listed there.

**SHOW:** Rename the credential to `Odoo – BrightLeaf`. Click "Save". Green banner: "Connection tested successfully".

**SAY:** Rename it "Odoo, BrightLeaf", and click "Save". And there it is: "Connection tested successfully". n8n just knocked on Odoo's door, showed the key card, and Odoo said "come in".

**SHOW:** Briefly show a failed test example (wrong database name) with a red error, then fix it.

**SAY:** See a red error instead? It's almost always one of three things: extra text at the end of the URL, a typo in the database name, or your password pasted instead of the API key. Fix it and save again.

**SHOW:** The Credentials tab now lists two items: "Anthropic – BrightLeaf" and "Odoo – BrightLeaf".

**SAY:** Look at our key cabinet. Two keys, both locked away safely. A brain, and a door to the ERP. That's everything Stocky needs.

---

## [ON CAMERA] Outro: Your Desk Is Ready (22:30–24:00)

And that's it. We've set up the basic toolkit Stocky needs to get to work.

If you've followed along, you've now got n8n ready, your AI credential stored safely, and your Odoo connection prepared.

Before we finish, let's quickly go over the three things I want you to remember from this video.

First, n8n is where we'll build our workflows. A trigger starts the workflow, nodes perform the individual steps, and connections pass information from one step to the next. Every time the workflow runs, n8n saves a record in Executions.

Second, treat API keys like actual keys to your business systems. Keep them inside n8n Credentials. Never paste them into chats, spreadsheets or emails. And when you're using an AI API, always set a spending limit so you know what you're allowing it to cost.

And third, AI usage doesn't have to be expensive. Our supplier follow-up email costs a fraction of a cent. What matters is giving the AI clear instructions and choosing the right model for the task.

Now, there's a little activity to complete before moving on.

Open the V05 Activity Toolkit Setup workbook.

Start with the Setup Checklist and tick off each step you've completed today.

Then go to the Credentials Safety Log. Record where each credential is stored and when it needs to be renewed. Remember, record where the key lives, never the actual key.

Finally, open the Cost Estimator and enter some numbers based on your own company or the tasks you expect Stocky to handle.

Once you've done that, take the Video 5 quiz to check your understanding.

And in the next video, we'll bring all of this together.

We'll give Stocky a chat window, connect the Odoo credential we prepared today, and you'll be able to ask a question like, "What's running low?"

For the first time, Stocky will actually connect to your ERP, read the live stock information, and give you an answer.

That's Video 6: Your First Agent — Stocky Reads the ERP.

I'll see you there!
