/**
 * The ERP Agent Blueprint: builds the Lesson 5, 6 and 7 Knowledge Check quizzes as Google Forms.
 * How to use: script.google.com > New project > paste this whole file > Save > select "createQuizzes" > Run.
 * Use a NEW project, and run it only once (each run creates new forms).
 * Already made the Lesson 5-6 forms? Delete those two entries from QUIZZES below before running.
 * The form links appear in the Execution log.
 */
const QUIZZES = [
  {
    "lesson": 5,
    "title": "Your No-Code Toolkit: Setting Up n8n and Your AI Brain",
    "next": "Lesson 6",
    "items": [
      {
        "q": "1. In n8n, what is a trigger?",
        "opts": [
          "The AI model that writes the answer",
          "The doorbell that starts the workflow, for example a button, a schedule or a chat message",
          "The line that connects two nodes",
          "The place where API keys are stored"
        ],
        "correct": 1,
        "why": "A trigger is the doorbell that starts the recipe. Nothing in n8n runs until a trigger fires: a manual button, a schedule, a chat message or a webhook."
      },
      {
        "q": "2. What is a node in n8n?",
        "opts": [
          "One step, one Lego block on the recipe card",
          "A type of API key",
          "A list of past runs",
          "The name of your n8n web address"
        ],
        "correct": 0,
        "why": "A node is one step on the recipe card, like one Lego block. You chain nodes together to build a workflow."
      },
      {
        "q": "3. Sarah builds two nodes on the canvas, presses \"Execute workflow\", and only the first node runs. The second node has no green tick. What is the most likely reason?",
        "opts": [
          "Her Claude credits have run out",
          "The two nodes are not joined by a connection",
          "n8n only runs one node at a time on the free trial",
          "She forgot to rename the workflow"
        ],
        "correct": 1,
        "why": "Information flows only along connections. A node that isn't connected never receives anything, so it never runs. Forgetting to connect a node is one of the most common beginner mistakes."
      },
      {
        "q": "4. Where should you look first to see when a workflow ran, how long it took, and whether it succeeded or failed?",
        "opts": [
          "The Credentials tab",
          "The Anthropic console",
          "The Executions tab",
          "The Odoo Settings page"
        ],
        "correct": 2,
        "why": "The Executions tab is your logbook (think CCTV footage for your recipe card). Every run is saved with its time, duration, status and data."
      },
      {
        "q": "5. True or False: If you already pay for a Claude Pro or ChatGPT Plus subscription, that subscription also pays for the API usage of your n8n workflows.",
        "opts": [
          "True",
          "False"
        ],
        "correct": 1,
        "why": "Chat subscriptions cover the chat website only. API usage is billed separately, pay-as-you-go, through console.anthropic.com or platform.openai.com."
      },
      {
        "q": "6. Scenario: Sarah has just created her Claude API key in the Anthropic console. Tom suggests she paste it into the \"Suppliers\" tab of the BrightLeaf Google Sheet \"so the team can find it\". What should she do?",
        "opts": [
          "Paste it into the Google Sheet, but in a hidden column",
          "Email it to herself so she has a backup",
          "Paste it only into an n8n Credential, and record in her Credentials Safety Log WHERE the key lives, never the key itself",
          "Paste it into a ChatGPT chat and ask ChatGPT to remember it"
        ],
        "correct": 2,
        "why": "API keys go in n8n Credentials, where they are stored encrypted. Spreadsheets, emails and chats are like hanging the master key on the noticeboard. A safety log should record where the key lives and when to renew it, never the key itself."
      },
      {
        "q": "7. Which combination best protects you from a surprise AI bill?",
        "opts": [
          "Use the most expensive model so it makes fewer mistakes",
          "Prepaid credits with auto reload OFF, a monthly spending limit, and an email alert",
          "Run workflows only at night",
          "Share one API key across the whole company"
        ],
        "correct": 1,
        "why": "Prepaid credits with auto reload off mean usage simply stops when the money runs out, and a monthly limit plus an alert keeps you in control even if a workflow misbehaves."
      },
      {
        "q": "8. AI usage is billed in tokens. Roughly how many words is 1,000 tokens?",
        "opts": [
          "About 10 words",
          "About 75 words",
          "About 750 words",
          "About 75,000 words"
        ],
        "correct": 2,
        "why": "As a rule of thumb, 1,000 tokens is about 750 words. That's why a short supplier email costs only a fraction of a cent."
      },
      {
        "q": "9. Scenario: Sarah saves her Odoo credential in n8n and gets a red error instead of \"Connection tested successfully\". Her Site URL is https://brightleaf-demo.odoo.com/odoo/inventory. What is the most likely fix?",
        "opts": [
          "Activate developer mode again",
          "Shorten the Site URL to https://brightleaf-demo.odoo.com, with nothing after .odoo.com",
          "Replace the API key with a Claude API key",
          "Change the Database Name to \"Odoo\""
        ],
        "correct": 1,
        "why": "The Site URL must be just the base address of your Odoo database. Extra text at the end of the URL is one of the three most common reasons the Odoo credential fails (the other two are a database-name typo and pasting your password instead of the API key)."
      },
      {
        "q": "10. In the AI Agent node, what is the difference between the system message and the user message (prompt)?",
        "opts": [
          "There is no difference; they are two names for the same box",
          "The system message is the intern's job description and stays the same; the user message is today's task and changes each time",
          "The system message is written by n8n; the user message is written by Claude",
          "The system message holds the API key; the user message holds the email"
        ],
        "correct": 1,
        "why": "The system message is the permanent job description (\"You are Stocky, BrightLeaf's procurement assistant... never invent facts\"). The user message is the specific task for this run, such as the follow-up email for PO P00027."
      }
    ]
  },
  {
    "lesson": 6,
    "title": "Your First Agent: Stocky Reads the ERP",
    "next": "Lesson 7",
    "items": [
      {
        "q": "1. In Stocky v1, which trigger starts the workflow?",
        "opts": [
          "A Manual Trigger button",
          "A schedule that runs every morning at 7:00",
          "A Chat Trigger (\"On chat message\"), so every typed question starts the recipe",
          "An email arriving in Sarah's inbox"
        ],
        "correct": 2,
        "why": "Stocky v1 uses the Chat Trigger (\"When chat message received\"). Each message rings the doorbell and becomes the AI Agent's task through \"Connected Chat Trigger Node\"."
      },
      {
        "q": "2. What does the Simple Memory connected to the AI Agent do?",
        "opts": [
          "It stores every conversation forever in Odoo",
          "It lets Stocky remember the last few messages of the current conversation, so follow-up questions like \"And what about the hydraulic oil?\" make sense",
          "It saves the API keys",
          "It makes Stocky answer faster by caching stock levels"
        ],
        "correct": 1,
        "why": "Simple Memory is the intern's notepad for the current conversation. With a Context Window Length of 10, Stocky remembers the last 10 exchanges, which is why a short follow-up question works. It does not remember forever."
      },
      {
        "q": "3. Why did we choose only four fields (default_code, name, qty_available, standard_price) in \"Fields to Include\" for the products tool?",
        "opts": [
          "Odoo only allows four fields per request",
          "Fewer fields means less for Stocky to read: lower cost, faster answers, and less chance of confusion",
          "The other fields are secret",
          "n8n's free trial limits the number of fields"
        ],
        "correct": 1,
        "why": "Every extra field is more text for the AI to read, which means more tokens (cost), slower answers and more room for confusion. Give the intern the page they need, not the whole binder."
      },
      {
        "q": "4. In Odoo's supplier info (product.supplierinfo), what does the field called delay mean?",
        "opts": [
          "How many days the current shipment is late",
          "The supplier's payment terms",
          "The delivery lead time in days",
          "How long the API takes to respond"
        ],
        "correct": 2,
        "why": "In Odoo, delay on the vendor line is the delivery lead time in days. Because the name is misleading, we explain it in the tool description and the system prompt, so Stocky doesn't think a shipment is late."
      },
      {
        "q": "5. Which list shows the five parts of the prompt anatomy taught in this video?",
        "opts": [
          "Role, Goal, Tools, Rules, Output format",
          "Hello, Context, Question, Answer, Goodbye",
          "Trigger, Node, Connection, Execution, Credential",
          "SKU, Product, On hand, Reorder point, Gap"
        ],
        "correct": 0,
        "why": "Role (who it is), Goal (what success looks like), Tools (what it can use and when), Rules (guardrails and business definitions) and Output format (how the answer should look)."
      },
      {
        "q": "6. Scenario: Stocky says the Industrial Safety Gloves (BL-1004) have 240 pairs on hand, but Sarah believes it's 420. What should she do FIRST?",
        "opts": [
          "Argue with Stocky in the chat until it changes the number",
          "Delete the workflow and start again",
          "Open the Logs panel (or the Executions tab) and check what the Odoo tool actually returned, then compare it with Odoo itself",
          "Switch to a more expensive AI model"
        ],
        "correct": 2,
        "why": "The log shows exactly what Odoo returned. If the tool returned 240, the problem is in the Odoo data. If the tool returned 420 and Stocky said 240, the problem is the prompt or the agent's reading. Arguing in the chat doesn't tell you which."
      },
      {
        "q": "7. What is an AI hallucination?",
        "opts": [
          "When the AI refuses to answer",
          "When the AI gives a confident, plausible-sounding answer that isn't based on real data",
          "When the workflow fails with a red error",
          "When the Odoo connection test fails"
        ],
        "correct": 1,
        "why": "Language models produce the most likely-sounding words. Without real data, they can still produce a confident answer, such as a delivery date, that is simply made up. In supply chain, that can mean broken customer promises."
      },
      {
        "q": "8. True or False: Because Stocky v1's Odoo tools only use the \"Get Many\" operation, Stocky can read data in Odoo but cannot create, change or delete anything there.",
        "opts": [
          "True",
          "False"
        ],
        "correct": 0,
        "why": "\"Get Many\" only reads records. Stocky v1 is read-only by design, which makes it safe to experiment with. Taking action comes later, always with human approval."
      },
      {
        "q": "9. Scenario: Sarah asks Stocky, \"When will PO P00027 arrive?\" Stocky has no tool for purchase orders. Which answer shows that her system prompt is working well?",
        "opts": [
          "\"PO P00027 will arrive next Tuesday.\"",
          "\"It should arrive in about 3 weeks, around the end of the month.\"",
          "\"I don't know. That information isn't in the Odoo data I can see. I can't read purchase orders; please check Purchase → Orders in Odoo.\"",
          "\"Purchase orders usually arrive on time.\""
        ],
        "correct": 2,
        "why": "The rules \"only answer from tool data\" and \"say I don't know\" make Stocky admit what it can't see and point Sarah to where she can check. Answers A, B and D are confident guesses: hallucinations."
      },
      {
        "q": "10. According to Stocky's rules, BL-1008 LED Warehouse Light has 34 on hand and a reorder point of 30. How should Stocky classify it?",
        "opts": [
          "Running low, because it is close to the reorder point",
          "On the watch list, because it is above the reorder point by 15% or less (about 13%)",
          "Fine, no mention needed",
          "Out of stock"
        ],
        "correct": 1,
        "why": "34 is above 30, so it is not running low. But 34 is only about 13% above the reorder point, within the 15% watch-list rule, and with a 28-day lead time from Shenzhen, it's exactly the item Sarah wants flagged early."
      }
    ]
  },
  {
    "lesson": 7,
    "title": "Agents That Take Action: Draft Purchase Orders with Human Approval",
    "next": "Lesson 8",
    "items": [
      {
        "q": "1. In the traffic-light rule, which of these is an AMBER action for Stocky?",
        "opts": [
          "Reading the quantity on hand of every product",
          "Creating a draft RFQ in Odoo that hasn't been sent to anyone",
          "Confirming a purchase order and emailing it to the supplier",
          "Approving a supplier's invoice for payment"
        ],
        "correct": 1,
        "why": "A draft RFQ is amber: something is created, but nothing is committed and it can be deleted in two clicks. Reading (A) is green; confirming a PO (C) and approving payments (D) are red."
      },
      {
        "q": "2. What does \"human-in-the-loop\" mean in this course?",
        "opts": [
          "A person has to type every number into Odoo by hand",
          "The agent asks a human to approve before it takes an important action, like a manager's signature before the check goes out",
          "A human watches the n8n screen all day",
          "The agent sends a report after the order is already placed"
        ],
        "correct": 1,
        "why": "Human-in-the-loop is the manager's signature before the check goes out. The agent prepares the work and a person approves the important action."
      },
      {
        "q": "3. BrightLeaf's reorder point for Pallet Jack Wheels (BL-1005) is 25 and there are 18 on hand. Using the rule \"reorder point × 2 − on hand\", what is the suggested order quantity?",
        "opts": [
          "7",
          "25",
          "32",
          "50"
        ],
        "correct": 2,
        "why": "25 × 2 = 50, and 50 − 18 = 32. The rule \"fills the shelf back up to twice the reorder point\". It's simple and predictable, which is exactly what you want in week one."
      },
      {
        "q": "4. Which n8n node starts the workflow every morning at 8am without anyone typing anything?",
        "opts": [
          "Chat Trigger",
          "Schedule Trigger",
          "Filter",
          "Edit Fields (Set)"
        ],
        "correct": 1,
        "why": "The Schedule Trigger is the alarm-clock doorbell. The Chat Trigger (A) waits for someone to type a message, which is what we used in Video 6."
      },
      {
        "q": "5. Why did we set the workflow Timezone to America/New_York in Settings?",
        "opts": [
          "Because n8n only works in the USA",
          "So that Odoo shows prices in US dollars",
          "So \"8am\" means 8am at the Columbus warehouse, not 8am on some other clock",
          "Because Gmail needs it to send approval buttons"
        ],
        "correct": 2,
        "why": "Without the right timezone, n8n might use a different clock, so \"8am\" could arrive in the middle of your evening. Always set the timezone to where your warehouse is."
      },
      {
        "q": "6. Which Gmail action pauses the workflow until someone clicks Approve or Reject?",
        "opts": [
          "Send a message",
          "Reply to a message",
          "Send message and wait for response",
          "Add label to message"
        ],
        "correct": 2,
        "why": "\"Send message and wait for response\" with Response Type \"Approval\" sends Approve and Reject buttons and pauses the workflow until someone clicks one, or until the wait limit (we used one day) runs out."
      },
      {
        "q": "7. Scenario: Stocky suggests ordering 49 drums of Hydraulic Oil at $54 each ($2,646). BrightLeaf's rule says any order over $2,000 needs Mr. Harrison. What should happen?",
        "opts": [
          "Stocky confirms the PO because the stock is low",
          "The IF node \"Over $2,000?\" sends the approval email to Mr. Harrison instead of Sarah",
          "Sarah approves it anyway because she's the procurement manager",
          "Stocky splits it into two orders of $1,323 to avoid the rule"
        ],
        "correct": 1,
        "why": "The IF node is Mr. Harrison's rule written as a block: over $2,000 goes to him. Splitting orders to dodge an approval limit (D) is exactly the behaviour guardrails exist to stop."
      },
      {
        "q": "8. Scenario: Sarah gets an approval email for 780 pairs of Industrial Safety Gloves, but she knows 500 pairs are already arriving on Thursday on an open purchase order. What should she do?",
        "opts": [
          "Approve it, because the agent is always right",
          "Reject it, and later consider switching the workflow to use Odoo's Forecasted Quantity, which counts incoming orders",
          "Delete the whole workflow",
          "Approve it and cancel the Thursday delivery"
        ],
        "correct": 1,
        "why": "This is why the human stays in the loop: Sarah knows about stock on the way. The formula only sees quantity on hand; Odoo's Forecasted Quantity also counts open purchase orders."
      },
      {
        "q": "9. True or False: Once the test runs perfectly, it's a good idea to let Stocky confirm purchase orders automatically from week one.",
        "opts": [
          "True",
          "False"
        ],
        "correct": 1,
        "why": "Run with approvals for at least a month and count how often you reject. Confirming POs is a red action, and it stays with a human until the rules have proven themselves."
      },
      {
        "q": "10. In the \"ten times too big\" story, which guardrail would have caught the 6,000-pair glove order?",
        "opts": [
          "A faster internet connection",
          "A bigger warehouse",
          "Any of these: a human approval step, a maximum order value, or a sanity check that flags quantities far above normal",
          "Using a different email provider"
        ],
        "correct": 2,
        "why": "The automation did exactly what it was told. A human approval, a maximum order value and a sanity check (\"this is 10× the usual quantity\") are each enough to stop it, and Stocky now has all three."
      }
    ]
  }
];

function createQuizzes() {
  QUIZZES.forEach(function (qz) {
    const form = FormApp.create('Lesson ' + qz.lesson + ' Knowledge Check: ' + qz.title);
    form.setIsQuiz(true)
      .setDescription('The ERP Agent Blueprint · Lesson ' + qz.lesson + '\n10 questions, about 10 minutes. You will see your score and the correct answers, with explanations, as soon as you submit. Got 8 or more? You are ready for ' + qz.next + '.')
      .setCollectEmail(false)
      .setLimitOneResponsePerUser(false)
      .setAllowResponseEdits(false)
      .setShowLinkToRespondAgain(true)
      .setProgressBar(true)
      .setConfirmationMessage('Thanks for completing the quiz! Click "View score" to see your result and the explanations. Then share your score in the Skool Community, and if you have any doubts, send me a DM on Skool.');
    form.addTextItem().setTitle('Your first name (optional)').setRequired(false);
    qz.items.forEach(function (it) {
      const item = form.addMultipleChoiceItem();
      item.setTitle(it.q)
        .setChoices(it.opts.map(function (o, i) { return item.createChoice(o, i === it.correct); }))
        .setPoints(1)
        .setRequired(true)
        .setFeedbackForCorrect(FormApp.createFeedback().setText('Correct! ' + it.why).build())
        .setFeedbackForIncorrect(FormApp.createFeedback().setText('Not quite. The right answer is: ' + it.opts[it.correct] + '. ' + it.why).build());
    });
    Logger.log('Lesson ' + qz.lesson + ' quiz: share this link in Skool > ' + form.getPublishedUrl());
    Logger.log('Lesson ' + qz.lesson + ' quiz: edit link (keep private) > ' + form.getEditUrl());
  });
}
