/**
 * Agentic SCM – FREE Live Masterclass registration
 * "How to Build AI Agents for Real-World Supply Chain Operations"
 *
 * What this script does (run it ONCE):
 *   1. Creates the registration Google Form (3 short sections).
 *   2. Creates a Google Sheet and links it: every registration lands there automatically.
 *   3. Adds a trigger that emails each new registrant a "You're in!" confirmation
 *      with the session details and an Add-to-Google-Calendar link.
 *
 * How to use:
 *   script.google.com > New project > paste this whole file > fill in SESSION below > Save
 *   > choose "setupRegistration" in the toolbar > Run > allow the permissions.
 *   The form link (to share) and the sheet link appear in the Execution log.
 *   Later, when you have the meeting link: put it in SESSION.joinLink and Save
 *   (new confirmation emails will include it automatically).
 */
const SESSION = {
  title: 'How to Build AI Agents for Real-World Supply Chain Operations',
  dateText: 'Wednesday, 10 December 2026',      // shown to people
  timeText: '6:00 PM – 8:00 PM IST (India time)',  // shown to people
  startUtc: '20261210T123000Z',                  // 6:00 PM IST = 12:30 UTC (for the calendar link)
  endUtc: '20261210T143000Z',                    // 8:00 PM IST = 14:30 UTC
  platform: 'Google Meet',                       // or 'Zoom' / 'Microsoft Teams'
  joinLink: '',                                  // leave empty until you have it
  host: 'Agentic SCM',
  community: 'https://www.skool.com/agentic-scm-6915/about',
  senderName: 'Agentic SCM',
};

function setupRegistration() {
  const form = FormApp.create('FREE Live Masterclass: Build AI Agents for Supply Chain');
  form.setTitle('🚀 FREE Live Masterclass: Build AI Agents for Real-World Supply Chain Operations')
    .setDescription(
      'Still spending hours on Excel reports, stock checks and repetitive supply chain tasks?\n\n' +
      'Join a practical 2-hour live session where we build and demo an Inventory Intelligence Agent ' +
      'with n8n, Claude and Excel. It reads inventory data, flags stockout and excess-stock risks, ' +
      'and explains what to do about them.\n\n' +
      '📅 ' + SESSION.dateText + '\n' +
      '⏰ ' + SESSION.timeText + '\n' +
      '💻 Live on ' + SESSION.platform + '  ·  🎟️ FREE\n\n' +
      'You will see:\n' +
      '✅ What AI agents are (and how they differ from chatbots)\n' +
      '✅ How n8n connects Excel data with AI\n' +
      '✅ How Claude analyses inventory and explains stock risks\n' +
      '✅ A live working Inventory Intelligence Agent\n' +
      '✅ Live Q&A about your own supply chain use cases\n\n' +
      'No programming background needed. Takes 2 minutes to register 👇')
    .setCollectEmail(false)
    .setLimitOneResponsePerUser(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setProgressBar(true)
    .setConfirmationMessage(
      "🎉 You're in! Check your inbox for a confirmation email with the session details and an " +
      'Add-to-Calendar link (look in Promotions/Spam if you can\'t see it).\n\n' +
      'Before the session: think of ONE repetitive task you would love to hand to an AI agent. ' +
      'Bring it to the Q&A!\n\nSee you live,\n' + SESSION.host);

  // ---------- Section 1: about you
  form.addSectionHeaderItem().setTitle('👋 First, who are you?')
    .setHelpText('We use this only to send your joining link and reminders.');
  form.addTextItem().setTitle('Full name').setRequired(true);
  form.addTextItem().setTitle('Email address')
    .setHelpText('Your joining link goes here, so please double-check it.')
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().setHelpText('Please enter a valid email address.').build())
    .setRequired(true);
  form.addTextItem().setTitle('WhatsApp number (optional)')
    .setHelpText('With country code, e.g. +91 98765 43210. Only for a short reminder before we go live.');
  const country = form.addListItem().setTitle('Country').setRequired(true);
  country.setChoiceValues(['India', 'United Arab Emirates', 'Saudi Arabia', 'United States', 'United Kingdom', 'Canada',
    'Germany', 'Singapore', 'Malaysia', 'Australia', 'Other']);
  form.addTextItem().setTitle('LinkedIn profile URL (optional)');

  // ---------- Section 2: your work
  form.addPageBreakItem().setTitle('🏭 Your supply chain world')
    .setHelpText('This helps us pick demo examples that match your job.');
  const role = form.addMultipleChoiceItem().setTitle('Which best describes your role?').setRequired(true);
  role.setChoices(['Supply chain analyst', 'Inventory / demand planner', 'Procurement / purchasing', 'Logistics / warehouse',
    'Supply chain manager / head', 'ERP / operations consultant', 'Student / fresher'].map((c) => role.createChoice(c))).showOtherOption(true);
  const exp = form.addMultipleChoiceItem().setTitle('Years of experience').setRequired(true);
  exp.setChoiceValues(['Student / fresher', '0–2 years', '3–5 years', '6–10 years', '10+ years']);
  const ind = form.addListItem().setTitle('Industry').setRequired(true);
  ind.setChoiceValues(['Manufacturing', 'Retail / e-commerce', 'FMCG / consumer goods', 'Pharma / healthcare', 'Logistics / 3PL',
    'Automotive', 'Food & beverage', 'Consulting / IT services', 'Other']);
  const tools = form.addCheckboxItem().setTitle('Which tools do you use every week?').setHelpText('Tick all that apply.');
  tools.setChoices(['Excel', 'Google Sheets', 'SAP', 'Oracle', 'Odoo', 'Microsoft Dynamics', 'Power BI / Tableau']
    .map((c) => tools.createChoice(c))).showOtherOption(true);

  // ---------- Section 3: your AI starting point
  form.addPageBreakItem().setTitle('🤖 Your AI starting point')
    .setHelpText('No wrong answers. Beginners are very welcome!');
  const lvl = form.addMultipleChoiceItem().setTitle('Where are you with AI and automation today?').setRequired(true);
  lvl.setChoiceValues([
    '🌱 Just curious: I have not used AI at work yet',
    '✍️ I use ChatGPT / Claude for writing or questions',
    '⚙️ I have tried automation tools (n8n, Zapier, Make, Power Automate)',
    '🚀 I have already built workflows or AI agents']);
  form.addParagraphTextItem().setTitle('What is ONE repetitive task you would love to hand to an AI agent?')
    .setHelpText('e.g. "Checking which SKUs will run out next week", "Chasing suppliers for late POs". ' +
      'We may pick a few answers as live examples 👀')
    .setRequired(true);
  const want = form.addCheckboxItem().setTitle('What do you most want from this session?').setHelpText('Tick all that apply.');
  want.setChoices(['See a working AI agent demo', 'Learn n8n basics', 'Use Claude on my own business data',
    'Ideas I can apply in my job this month', 'Ask my own questions in the Q&A'].map((c) => want.createChoice(c)));
  const ready = form.addCheckboxItem().setTitle('Which of these do you already have? (optional)')
    .setHelpText('Not needed to attend: we just want to know where to start.');
  ready.setChoiceValues(['An n8n account', 'A Claude account', 'ChatGPT', 'None yet']);
  const heard = form.addMultipleChoiceItem().setTitle('How did you hear about this session?').setRequired(true);
  heard.setChoices(['LinkedIn post', 'LinkedIn message', 'Agentic SCM Skool community', 'WhatsApp group', 'A friend or colleague']
    .map((c) => heard.createChoice(c))).showOtherOption(true);
  const consent = form.addCheckboxItem().setTitle('Joining details').setRequired(true);
  consent.setChoiceValues(['Yes, email me the joining link and session reminders']);

  // ---------- Linked Google Sheet
  const ss = SpreadsheetApp.create('Live Masterclass Registrations');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();

  // ---------- Confirmation email trigger
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'onRegistration').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onRegistration').forForm(form).onFormSubmit().create();
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());

  Logger.log('SHARE THIS registration link > ' + form.getPublishedUrl());
  try { Logger.log('Short link > ' + form.shortenFormUrl(form.getPublishedUrl())); } catch (err) { /* short links not available on every account */ }
  Logger.log('Edit the form (keep private) > ' + form.getEditUrl());
  Logger.log('Registrations sheet > ' + ss.getUrl());
}

/** Runs automatically for every new registration: sends the confirmation email. */
function onRegistration(e) {
  const answers = {};
  e.response.getItemResponses().forEach((r) => { answers[r.getItem().getTitle()] = r.getResponse(); });
  const email = String(answers['Email address'] || '').trim();
  if (!email) return;
  const name = String(answers['Full name'] || '').trim().split(' ')[0] || 'there';
  const cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent('FREE Live Masterclass: ' + SESSION.title) +
    '&dates=' + SESSION.startUtc + '/' + SESSION.endUtc +
    '&details=' + encodeURIComponent('Hosted by ' + SESSION.host + ' on ' + SESSION.platform + '.\n' +
      (SESSION.joinLink ? 'Join: ' + SESSION.joinLink : 'The joining link will be emailed before the session.')) +
    (SESSION.joinLink ? '&location=' + encodeURIComponent(SESSION.joinLink) : '');
  const join = SESSION.joinLink
    ? '<p style="margin:18px 0"><a href="' + SESSION.joinLink + '" style="background:#16A34A;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Join the live session</a></p>'
    : '<p>🔗 We will email you the ' + SESSION.platform + ' joining link 24 hours before we go live.</p>';
  const html =
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1F2A44;line-height:1.5;max-width:560px">' +
    '<h2 style="color:#2563EB;margin-bottom:4px">You\'re in, ' + name + '! 🎉</h2>' +
    '<p>Thanks for registering for our FREE live masterclass:<br><b>' + SESSION.title + '</b></p>' +
    '<p>📅 <b>' + SESSION.dateText + '</b><br>⏰ <b>' + SESSION.timeText + '</b><br>💻 Live on ' + SESSION.platform + '</p>' +
    join +
    '<p><a href="' + cal + '">📌 Add it to your Google Calendar</a></p>' +
    '<p><b>What you will see:</b> a live Inventory Intelligence Agent built with n8n, Claude and Excel that flags ' +
    'stockout and excess-stock risks and explains what to do about them.</p>' +
    '<p><b>Your homework (1 minute):</b> think of one repetitive task you would love to hand to an AI agent. Bring it to the Q&amp;A!</p>' +
    '<p>Meanwhile, say hello in our community: <a href="' + SESSION.community + '">Agentic SCM on Skool</a></p>' +
    '<p>See you live,<br>' + SESSION.host + '</p></div>';
  MailApp.sendEmail({
    to: email,
    subject: "You're in! FREE AI Agents for Supply Chain masterclass, " + SESSION.dateText,
    htmlBody: html,
    name: SESSION.senderName,
  });
}
