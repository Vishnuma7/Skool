/**
 * The ERP Agent Blueprint: builds the Lesson 10 Knowledge Check quizzes as Google Forms.
 * How to use: script.google.com > New project > paste this whole file > Save > select "createQuizzes" > Run.
 * Use a NEW project, and run it only once (each run creates new forms).
 * The form links appear in the Execution log.
 */
const QUIZZES = [
  {
    "lesson": 10,
    "title": "Going Live Safely + Your Capstone Project",
    "next": "your capstone project",
    "items": [
      {
        "q": "1. What does \"least privilege\" mean for an AI agent like Stocky?",
        "opts": [
          "The agent gets the cheapest AI model available",
          "The agent gets only the access it needs to do its job, and nothing more",
          "The agent can only run once a week",
          "Only the least senior employee may use the agent"
        ],
        "correct": 1,
        "why": "Least privilege means the agent gets only the key cards it needs. If something goes wrong, the damage is limited by the lock, not just by the prompt."
      },
      {
        "q": "2. Which Odoo access rights should the \"Stocky Bot\" user have for BrightLeaf's reorder agent?",
        "opts": [
          "Administration: Settings, so it never gets blocked",
          "Sales: Administrator and Accounting: Billing",
          "Inventory: User and Purchase: User, everything else blank",
          "No rights at all; the agent should use Sarah's login"
        ],
        "correct": 2,
        "why": "Stocky reads products and stock and creates RFQs, so Inventory: User and Purchase: User are enough. Admin, Sales and Accounting rights would open doors it never needs."
      },
      {
        "q": "3. Where should an API key be stored?",
        "opts": [
          "In a WhatsApp group so the team can find it",
          "In the AI prompt, so the agent knows it",
          "In a Google Sheet tab called \"Passwords\"",
          "Only in n8n Credentials, which stores it encrypted"
        ],
        "correct": 3,
        "why": "A key lives in exactly one place: n8n Credentials (encrypted). Keys in chats, sheets, screenshots or prompts should be treated as stolen."
      },
      {
        "q": "4. What is the safe order of steps when rotating Stocky's Odoo API key?",
        "opts": [
          "Delete the old key → create a new key → update n8n",
          "Create a new key → update and test the n8n credential → then delete the old key",
          "Update n8n first → create the new key next week",
          "Keep using the same key forever; rotation is optional"
        ],
        "correct": 1,
        "why": "New key first, update and test n8n, then delete the old key. That way Stocky never goes offline during the change."
      },
      {
        "q": "5. True or False: The n8n Error Trigger workflow also fires when you click \"Test workflow\" manually.",
        "opts": [
          "True",
          "False"
        ],
        "correct": 1,
        "why": "The Error Trigger only fires for automatic (production) runs. To test it, use a test copy with a schedule, break something on purpose, and activate it briefly."
      },
      {
        "q": "6. Why should you tick \"For testing purposes\" when duplicating your Odoo database?",
        "opts": [
          "It makes the copy load faster",
          "It turns off outgoing emails and scheduled jobs in the copy, so tests can't contact real suppliers",
          "It deletes all products in the copy",
          "It gives the copy unlimited users for free"
        ],
        "correct": 1,
        "why": "The testing option neutralises the copy: no real emails and no scheduled jobs. That is what makes it a safe sandbox."
      },
      {
        "q": "7. Sarah wants to change the prompt in the live \"Daily Reorder Check\" workflow. What should she do first?",
        "opts": [
          "Edit the live workflow directly and hope it works",
          "Duplicate it as a dated BACKUP (and download it), edit and test the copy on the TEST credential, then swap",
          "Delete the workflow and rebuild it from scratch",
          "Ask Stocky to edit its own workflow"
        ],
        "correct": 1,
        "why": "Golden rule: duplicate → edit the copy on TEST → test → swap. The dated backup lets her go back to the working version in seconds."
      },
      {
        "q": "8. Which TWO settings best protect BrightLeaf from a surprise AI bill?",
        "opts": [
          "A monthly spend limit (with an alert) in the AI provider console, and Max Iterations on the AI Agent node",
          "A longer Odoo password and a new Gmail address",
          "Turning off the Monday Report and the Decision Log",
          "Using Google Sheets instead of Airtable"
        ],
        "correct": 0,
        "why": "A spend limit caps the worst-case monthly bill, and Max Iterations stops a confused agent from looping through tools over and over in one run."
      },
      {
        "q": "9. Sarah used to spend 12 hours a week on this work; now she spends 2. Her cost is $20/hour and she works 48 weeks a year. What is the yearly value of the time saved?",
        "opts": [
          "$2,400",
          "$4,800",
          "$9,600",
          "$11,520"
        ],
        "correct": 2,
        "why": "(12 − 2) hours × $20 × 48 weeks = 10 × 20 × 48 = $9,600 a year. Against roughly $384 a year of tool costs, that's about a 25x return."
      },
      {
        "q": "10. Ahmed wants to start his capstone. He plans an agent that handles purchasing, sales quotes, invoices and HR leave requests all at once. What is the best advice?",
        "opts": [
          "Great plan; bigger is always more impressive",
          "Pick ONE painful use case, design it with the capstone brief, build it in a test environment, test with 10 questions, and share a 2-minute Loom demo",
          "Skip the design and start clicking in n8n",
          "Wait until he has learned to code"
        ],
        "correct": 1,
        "why": "Small and painful beats big and impressive. One clear use case, designed on paper, built and tested safely, and shared with the community is how a capstone succeeds."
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
