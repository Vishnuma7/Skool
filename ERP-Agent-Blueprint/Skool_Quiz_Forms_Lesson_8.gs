/**
 * The ERP Agent Blueprint: builds the Lesson 8 Knowledge Check quizzes as Google Forms.
 * How to use: script.google.com > New project > paste this whole file > Save > select "createQuizzes" > Run.
 * Use a NEW project, and run it only once (each run creates new forms).
 * The form links appear in the Execution log.
 */
const QUIZZES = [
  {
    "lesson": 8,
    "title": "Seeing Beyond the ERP: Connecting Outside APIs for Supply Chain Risk",
    "next": "Lesson 9",
    "items": [
      {
        "q": "1. Why did Sarah's LED lights arrive eleven days late, even though Odoo said there was \"plenty of time\"?",
        "opts": [
          "Odoo had the wrong unit cost",
          "Odoo didn't know about outside events: Golden Week factory closures and a storm that closed the port",
          "Sarah typed the wrong quantity",
          "The supplier's API key had expired"
        ],
        "correct": 1,
        "why": "Odoo's lead-time field said 28 days, but it couldn't see the Golden Week shutdown or the storm. The information was public; it just wasn't inside the ERP."
      },
      {
        "q": "2. What do Open-Meteo, Frankfurter and Nager.Date have in common?",
        "opts": [
          "They are all ERP systems",
          "They each need a paid API key",
          "They are free outside APIs that need no key, so you can test them straight from your browser",
          "They only work inside Odoo"
        ],
        "correct": 2,
        "why": "All three are free and need no API key (no hotel key card), so you can paste the address into a browser and see the labelled shopping list (JSON) come back. Open-Meteo asks commercial users to take a paid plan, so check its terms before daily business use."
      },
      {
        "q": "3. In the Open-Meteo address, what do `latitude=22.54&longitude=114.06` tell the \"waiter\"?",
        "opts": [
          "The currency to use",
          "The map pin for the city we want the forecast for (Shenzhen)",
          "The number of days in the forecast",
          "The supplier's Odoo vendor ID"
        ],
        "correct": 1,
        "why": "Latitude and longitude are the map pin. 22.54, 114.06 is Shenzhen; each supplier city has its own pair."
      },
      {
        "q": "4. Frankfurter doesn't serve the UAE dirham (AED), so Stocky only asks it for CNY and MXN. Why is that OK for the Dubai supplier?",
        "opts": [
          "The API is broken, so we should stop using it for every currency",
          "The dirham is pegged to the US dollar at about 3.67, so its dollar currency risk is about zero",
          "AED is the same as the Mexican peso",
          "The dirham only trades on weekends"
        ],
        "correct": 1,
        "why": "An API only serves what its kitchen stocks: Frankfurter uses European Central Bank rates, which don't include AED. Since the dirham is pegged to the dollar at about 3.67, the dollar-to-dirham move is about zero anyway, so we teach Stocky that fact in its rulebook."
      },
      {
        "q": "5. Using the course's rules, what is the risk band for a supplier scoring Weather 1, Holiday 2, Currency 1, Lead time 1?",
        "opts": [
          "LOW (0–3)",
          "MEDIUM (4–6)",
          "HIGH (7–10)",
          "It can't be scored"
        ],
        "correct": 1,
        "why": "1 + 2 + 1 + 1 = 5 out of 10, which falls in the MEDIUM band (4–6)."
      },
      {
        "q": "6. When adding an HTTP Request Tool to the AI Agent, which box matters most for helping Stocky decide WHEN to use the tool?",
        "opts": [
          "The node colour",
          "The Description",
          "The Method (GET)",
          "The workflow name"
        ],
        "correct": 1,
        "why": "The agent chooses tools by reading their descriptions. A clear description (\"Gets the 7-day forecast for one supplier city; give it latitude and longitude\") gets used correctly; a vague one gets ignored or misused."
      },
      {
        "q": "7. Scenario: Sarah opens `https://date.nager.at/api/v3/PublicHolidays/2026/AE` and gets a blank page. What should she conclude, and do?",
        "opts": [
          "The UAE has no public holidays in 2026, so the Holiday score for Gulf Lubricants is always 0",
          "Nager.Date doesn't cover the UAE; she should give Stocky a short written list of UAE holidays (like National Day, 2–3 Dec) in its instructions",
          "Her internet is down",
          "She needs to buy an API key"
        ],
        "correct": 1,
        "why": "Blank means \"no data for this country\", not \"no holidays\". Good agents work around gaps with written rules instead of guessing."
      },
      {
        "q": "8. Scenario: Stocky says \"Shenzhen BrightTech: HIGH risk (8/10). Golden Week holiday + typhoon warning; order LED lights 10 days earlier.\" What is the BEST next step for Sarah?",
        "opts": [
          "Immediately triple the LED order without checking anything",
          "Ignore it, because AI can be wrong",
          "Treat it as guidance: check stock cover, confirm the factory's closure dates with the supplier, check the official weather service, then decide",
          "Cancel all orders from China"
        ],
        "correct": 2,
        "why": "The score is guidance, not truth. It tells Sarah where to look today; she combines it with what she knows and makes the call."
      },
      {
        "q": "9. True or False: The Supplier Risk Score is an accurate prediction of exactly which supplier will be late.",
        "opts": [
          "True",
          "False"
        ],
        "correct": 1,
        "why": "Forecasts are guesses, holiday data has gaps and the rules are simple on purpose. The score points your attention; it doesn't predict the future. Review it monthly against what actually happened."
      },
      {
        "q": "10. What is a \"fire drill\" in this video?",
        "opts": [
          "Testing the agent with a pretend emergency (e.g. \"assume 110 km/h winds in Shenzhen\") to check it reacts properly",
          "Deleting the workflow and starting again",
          "Turning off all the tools",
          "Sending the risk report to the fire brigade"
        ],
        "correct": 0,
        "why": "Like testing a smoke alarm, a fire drill feeds the agent a realistic \"what if\" to make sure it scores and explains a serious situation correctly before a real one happens."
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
