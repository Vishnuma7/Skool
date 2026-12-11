/**
 * The ERP Agent Blueprint: builds the Lesson 1 Knowledge Check quizzes as Google Forms.
 * How to use: script.google.com > New project > paste this whole file > Save > select "createQuizzes" > Run.
 * Use a NEW project, and run it only once (each run creates new forms).
 * The form links appear in the Execution log.
 */
const QUIZZES = [
  {
    "lesson": 1,
    "title": "Why Your ERP Needs an AI Agent",
    "next": "Lesson 2",
    "items": [
      {
        "q": "1. Which description best matches an AI agent?",
        "opts": [
          "A chat window where you type questions and get answers",
          "A fixed set of steps that run in the same order every time",
          "A smart new intern who can read, think, use tools and take action, but needs clear instructions and supervision",
          "A spreadsheet macro that formats your stock report"
        ],
        "correct": 2,
        "why": "An agent is like a smart new intern: it reads, thinks, uses the tools you give it and acts, but it needs clear instructions and supervision. A is a chatbot, B is an automation."
      },
      {
        "q": "2. Sarah asks ChatGPT, \"How many pallet jack wheels do we have in stock right now?\" Why can't it answer?",
        "opts": [
          "The question is too long",
          "On its own, a chatbot has no access to BrightLeaf's ERP, so it only knows what you type into it",
          "ChatGPT doesn't understand supply chain words",
          "Pallet jack wheels are not in Odoo"
        ],
        "correct": 1,
        "why": "A chatbot is a brilliant brain in a room with no doors. Unless you connect it to the ERP through tools, it can't look up live stock."
      },
      {
        "q": "3. BrightLeaf has a rule: \"If quantity on hand is below the reorder point, send an email.\" Every day, the steps are identical. What is the best fit?",
        "opts": [
          "A simple automation (a recipe card)",
          "An AI agent",
          "A chatbot",
          "A new ERP module"
        ],
        "correct": 0,
        "why": "The steps never change and the rule is clear, so a simple automation is cheaper, faster and more predictable than an agent. Save agents for tasks that need judgement."
      },
      {
        "q": "4. Which of these is NOT one of the five parts of every agent taught in this video?",
        "opts": [
          "Brain (the AI model, or LLM)",
          "Tools",
          "A printer",
          "Human supervisor"
        ],
        "correct": 2,
        "why": "The five parts are brain, instructions, tools, memory and a human supervisor. A printer is not one of them."
      },
      {
        "q": "5. In the Stocky demo, why did Stocky tell Sarah to order the pallet jack wheels (BL-1005) \"today\"?",
        "opts": [
          "Because they are the most expensive product",
          "Because Mr. Harrison asked for it",
          "Because the supplier is in Shenzhen, storms had hit Shenzhen, US Thanksgiving was coming (slow freight bookings), and the lead time is already 21 days",
          "Because the stock was at zero"
        ],
        "correct": 2,
        "why": "Stocky combined several signals: an overseas supplier, storms in Shenzhen, Thanksgiving slowing freight and a long lead time. That's judgement a fixed IF-rule can't make."
      },
      {
        "q": "6. What does \"LLM\" mean in this course, in plain terms?",
        "opts": [
          "The intern's brain: the type of AI that reads, reasons and writes language",
          "A type of ERP module for logistics",
          "The list of products below the reorder point",
          "A Google Sheet used for memory"
        ],
        "correct": 0,
        "why": "LLM stands for large language model. In our analogy, it's the intern's brain. On its own it can only think and write; tools let it act."
      },
      {
        "q": "7. Scenario: Sarah wants Stocky to start helping next week, but she is nervous about it spending money by mistake. What should she do first?",
        "opts": [
          "Give Stocky permission to send purchase orders directly, to save the most time",
          "Start with \"read and suggest\", and keep any spending action behind a human Approve button",
          "Wait until the AI is perfect before using it at all",
          "Let Tom approve everything instead"
        ],
        "correct": 1,
        "why": "Start with \"read and suggest\", then \"draft\", and keep \"send\" or \"spend\" behind a human approval. That's the manager's signature before the check goes out."
      },
      {
        "q": "8. Why does Stocky write its decisions into a Google Sheet (the \"Stocky_Decision_Log\")?",
        "opts": [
          "Because Odoo can't store numbers",
          "To give the agent memory and a record of what it decided and who approved it",
          "To make the email look nicer",
          "Because Google Sheets is the only free tool"
        ],
        "correct": 1,
        "why": "The log is Stocky's notebook. It lets the agent (and Mr. Harrison) look back at what was flagged, what was suggested and who approved it."
      },
      {
        "q": "9. Scenario: Sarah receives 40 supplier emails a week, each written differently. She needs to know which shipments are delayed and what that means for next week's stock. Which tool fits best?",
        "opts": [
          "A chatbot, because it can read text",
          "A simple automation with one IF rule",
          "An AI agent, because the task needs reading messy information, judgement and access to stock data",
          "Nothing, it can't be helped"
        ],
        "correct": 2,
        "why": "Every email is different and the answer must be connected to stock levels. That combination of reading, judging and using tools is exactly what agents are for."
      },
      {
        "q": "10. True or false: \"If your company uses SAP or Microsoft Dynamics instead of Odoo, the ideas in this course don't apply to you.\"",
        "opts": [
          "True",
          "False"
        ],
        "correct": 1,
        "why": "Every ERP has modules, records and fields, and most can be connected the same way. Odoo is used because it's free and safe to practise on."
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
