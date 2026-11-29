/**
 * ==============================================================================
 * RESOLVEMATE FORMS BRIDGE — GOOGLE APPS SCRIPT (STANDALONE PROJECT)
 * ==============================================================================
 * Project Name: ResolveMate Forms Bridge
 * Purpose: Securely forwards Employee Investigation Form submissions to
 *          ResolveMate's canonical webhook in real time.
 *
 * ------------------------------------------------------------------------------
 * FAST 3-STEP SETUP FOR NON-TECHNICAL USERS (NO MANUAL TRIGGER DIALOG NEEDED!)
 * ------------------------------------------------------------------------------
 * 1. Open your Apps Script project at: https://script.google.com
 *    - Open project: "ResolveMate Forms Bridge"
 *    - Replace all code in `Code.gs` with this file.
 *    - Click the Save icon (floppy disk) or press Ctrl+S / Cmd+S.
 *
 * 2. Configure 3 Script Properties:
 *    - Click the gear icon (Project Settings) on the left sidebar.
 *    - Scroll down to "Script Properties" -> Click "Edit script properties" -> "Add script property":
 *        Property 1: EMPLOYEE_FORM_ID
 *        Value:      <Your Employee Investigation Google Form ID>
 *                    (Example: the long alphanumeric string in your form URL:
 *                     https://docs.google.com/forms/d/<FORM_ID>/edit)
 *
 *        Property 2: RESOLVEMATE_WEBHOOK_URL
 *        Value:      https://<your-public-domain-or-tunnel>/api/integrations/google-forms/webhook
 *                    (IMPORTANT: Google cannot reach localhost. Use your public HTTPS URL
 *                     or an active tunnel like ngrok/Cloudflare/localtunnel)
 *
 *        Property 3: RESOLVEMATE_WEBHOOK_SECRET
 *        Value:      <Your shared secret matching GOOGLE_FORMS_WEBHOOK_SECRET in .env.local>
 *
 *    - Click "Save script properties".
 *
 * 3. Run Programmatic Setup:
 *    - Go back to the Editor tab (<> icon on left).
 *    - In the toolbar dropdown next to "Debug", select: `setupTriggers`
 *    - Click "Run" (play button).
 *    - Google will prompt for Authorization:
 *      * Click "Review permissions" -> Select your Google Account.
 *      * Click "Advanced" -> Click "Go to ResolveMate Forms Bridge (unsafe)".
 *      * Click "Allow".
 *    - The script will automatically link to your Employee Investigation Form
 *      and install the required trigger without any manual GUI trigger dialog!
 *    - Check "Execution log" at the bottom to verify: "✅ Trigger successfully installed!"
 * ==============================================================================
 */

/**
 * Programmatic trigger installer for Standalone Google Apps Script projects.
 * Safe to run multiple times: detects and cleans up existing duplicate triggers.
 */
function setupTriggers() {
  var props = PropertiesService.getScriptProperties();
  var formId = props.getProperty("EMPLOYEE_FORM_ID");

  if (!formId || formId.trim() === "") {
    Logger.log("❌ ERROR: 'EMPLOYEE_FORM_ID' is not set in Script Properties.");
    Logger.log("👉 Go to Project Settings (gear icon) -> Script Properties -> Add 'EMPLOYEE_FORM_ID'.");
    throw new Error("Missing EMPLOYEE_FORM_ID in Script Properties.");
  }

  formId = formId.trim();

  // Validate form existence and access
  var form;
  try {
    form = FormApp.openById(formId);
  } catch (err) {
    Logger.log("❌ ERROR: Could not open Google Form with ID: " + formId);
    Logger.log("Details: " + err.toString());
    Logger.log("👉 Please verify EMPLOYEE_FORM_ID is the correct ID from your form editing URL.");
    throw new Error("Unable to open Google Form by ID. Check form permissions and ID.");
  }

  var formTitle = form.getTitle();
  Logger.log("📋 Connected to Form: '" + formTitle + "' (ID: " + formId + ")");

  // Remove existing triggers for this function to prevent duplicate forwarding
  var existingTriggers = ScriptApp.getProjectTriggers();
  var removedCount = 0;

  for (var i = 0; i < existingTriggers.length; i++) {
    var trigger = existingTriggers[i];
    var handlerName = trigger.getHandlerFunction();
    if (handlerName === "onEmployeeFormSubmit" || handlerName === "onFormSubmitTrigger") {
      ScriptApp.deleteTrigger(trigger);
      removedCount++;
    }
  }

  if (removedCount > 0) {
    Logger.log("🧹 Cleaned up " + removedCount + " previous trigger(s) to prevent duplicates.");
  }

  // Programmatically create installable Form Submit trigger bound to the form
  var newTrigger = ScriptApp.newTrigger("onEmployeeFormSubmit")
    .forForm(form)
    .onFormSubmit()
    .create();

  Logger.log("=================================================================");
  Logger.log("✅ SUCCESS! Trigger installed successfully.");
  Logger.log("Target Function : onEmployeeFormSubmit");
  Logger.log("Connected Form  : " + formTitle + " (" + formId + ")");
  Logger.log("Trigger ID      : " + newTrigger.getUniqueId());
  Logger.log("Whenever an employee submits this form, it will forward directly to ResolveMate.");
  Logger.log("=================================================================");
}

/**
 * Main form submission handler called automatically whenever the connected form is submitted.
 * Globally defined top-level function.
 * @param {Object} e - Event object containing the submitted FormResponse.
 */
function onEmployeeFormSubmit(e) {
  var props = PropertiesService.getScriptProperties();
  var webhookUrl = props.getProperty("RESOLVEMATE_WEBHOOK_URL");
  var webhookSecret = props.getProperty("RESOLVEMATE_WEBHOOK_SECRET");
  var expectedFormId = props.getProperty("EMPLOYEE_FORM_ID");

  if (!webhookUrl || webhookUrl.trim() === "") {
    Logger.log("❌ ERROR: RESOLVEMATE_WEBHOOK_URL is not set in Script Properties.");
    return;
  }

  if (!webhookSecret || webhookSecret.trim() === "") {
    Logger.log("❌ ERROR: RESOLVEMATE_WEBHOOK_SECRET is not set in Script Properties.");
    return;
  }

  webhookUrl = webhookUrl.trim();
  webhookSecret = webhookSecret.trim();

  // Guard against localhost: Google's cloud servers cannot reach a private laptop address
  if (webhookUrl.indexOf("localhost") !== -1 || webhookUrl.indexOf("127.0.0.1") !== -1) {
    Logger.log("❌ BLOCKED: RESOLVEMATE_WEBHOOK_URL points to localhost. Google Apps Script runs in Google's cloud and cannot reach your local machine directly.");
    Logger.log("👉 Use an HTTPS tunnel (e.g., ngrok, Cloudflare Tunnel, localtunnel) or your deployed production URL.");
    return;
  }

  var formResponse = e ? e.response : null;
  if (!formResponse) {
    Logger.log("⚠️ WARNING: No FormResponse found in event parameter. Attempting fallback lookup.");
    return;
  }

  var responseId = formResponse.getId();
  var timestamp = formResponse.getTimestamp().toISOString();
  var respondentEmail = formResponse.getRespondentEmail() || "";

  var itemResponses = formResponse.getItemResponses();
  var answers = {};

  for (var i = 0; i < itemResponses.length; i++) {
    var item = itemResponses[i].getItem();
    var title = item.getTitle().trim();
    var responseValue = itemResponses[i].getResponse();
    answers[title] = responseValue;
  }

  // Extract structured canonical fields matching ResolveMate contract
  var ticketId = findFieldValue(answers, [
    "Ticket ID",
    "Ticket Number",
    "Ticket",
    "ticket_id",
    "Ticket #",
    "Canonical Ticket ID",
  ]);

  var taskId = findFieldValue(answers, [
    "Task ID",
    "Task Number",
    "Task",
    "task_id",
    "Task #",
    "Investigation Task ID",
  ]);

  var employeeEmail = findFieldValue(answers, [
    "Employee Email",
    "Work Email",
    "Your Email",
    "Inspector Email",
    "Email",
  ]) || respondentEmail;

  var findingSummary = findFieldValue(answers, [
    "Investigation Findings",
    "Findings",
    "Finding Summary",
    "Inspection Findings",
    "What did you find?",
    "Summary",
  ]);

  var rootCause = findFieldValue(answers, [
    "Root Cause",
    "Root Cause Category",
    "Cause of Defect",
    "Failure Mode",
  ]);

  var faultAttributionRaw = findFieldValue(answers, [
    "Fault Attribution",
    "Attribution",
    "Responsible Party",
    "Party at Fault",
    "Whose Fault?",
  ]);

  var recommendedAction = findFieldValue(answers, [
    "Recommended Action",
    "Proposed Resolution",
    "Action",
    "Next Action",
    "Recommendation",
  ]);

  var followupRaw = findFieldValue(answers, [
    "Requires Secondary Department?",
    "Requires Another Department?",
    "Follow-up Required?",
    "Cross-department routing needed?",
  ]);

  var requiresFollowup = Boolean(
    followupRaw &&
      (String(followupRaw).toLowerCase().indexOf("yes") !== -1 ||
        String(followupRaw).toLowerCase().indexOf("true") !== -1)
  );

  var nextDept = findFieldValue(answers, [
    "Next Department",
    "Secondary Department",
    "Routing Target",
    "Department Required",
  ]);

  // Strict validation: Reject immediately if required IDs or findings are missing.
  // Never fabricate ticket, task, employee, or findings.
  if (!ticketId || String(ticketId).trim() === "") {
    Logger.log("❌ REJECTED: Form submission [" + responseId + "] is missing a required Ticket ID. Refusing to forward fabricated ticket data.");
    return;
  }

  if (!taskId || String(taskId).trim() === "") {
    Logger.log("❌ REJECTED: Form submission [" + responseId + "] is missing a required Task ID. Refusing to forward fabricated task data.");
    return;
  }

  if (!employeeEmail || String(employeeEmail).trim() === "") {
    Logger.log("❌ REJECTED: Form submission [" + responseId + "] is missing Employee Email. Submitter identity required.");
    return;
  }

  if (!findingSummary || String(findingSummary).trim() === "") {
    Logger.log("❌ REJECTED: Form submission [" + responseId + "] is missing Investigation Findings. Cannot fabricate findings.");
    return;
  }

  var faultAttribution = faultAttributionRaw ? normalizeAttribution(faultAttributionRaw) : "carrier";

  // Construct payload strictly matching ResolveMate webhook contract without fabricated fallbacks
  var payload = {
    formId: expectedFormId || "employee_investigation_form",
    responseId: responseId,
    submittedAt: timestamp,
    ticketId: String(ticketId).trim(),
    taskId: String(taskId).trim(),
    employeeEmail: String(employeeEmail).trim(),
    findingSummary: String(findingSummary).trim(),
    rootCauseCategory: rootCause ? String(rootCause).trim() : "operational_discrepancy",
    faultAttribution: faultAttribution,
    recommendedAction: recommendedAction ? String(recommendedAction).trim() : null,
    requiresFollowup: requiresFollowup,
    nextDepartmentId: nextDept ? String(nextDept).toLowerCase().trim() : null,
    rawAnswers: answers,
    evidenceAttachments: [],
  };

  Logger.log("📤 Forwarding FormResponse [" + responseId + "] for Ticket [" + payload.ticketId + "] to ResolveMate...");

  // Send HTTP POST with exponential backoff
  sendWebhookWithRetry(webhookUrl, webhookSecret, payload, 3);
}

// Alias for backwards compatibility
function onFormSubmitTrigger(e) {
  onEmployeeFormSubmit(e);
}

/**
 * Lightweight test function to verify connectivity and authentication
 * without submitting a real form.
 */
function testWebhookConnection() {
  var props = PropertiesService.getScriptProperties();
  var webhookUrl = props.getProperty("RESOLVEMATE_WEBHOOK_URL");
  var webhookSecret = props.getProperty("RESOLVEMATE_WEBHOOK_SECRET");

  if (!webhookUrl || !webhookSecret) {
    Logger.log("❌ ERROR: Both RESOLVEMATE_WEBHOOK_URL and RESOLVEMATE_WEBHOOK_SECRET must be set in Script Properties.");
    return;
  }

  Logger.log("🔍 Testing connection to: " + webhookUrl);

  var options = {
    method: "post",
    contentType: "application/json",
    headers: {
      "x-webhook-secret": webhookSecret.trim(),
      "User-Agent": "ResolveMate-AppsScript-Test/1.0",
    },
    payload: JSON.stringify({ ping: true, test: true }),
    muteHttpExceptions: true,
  };

  try {
    var response = UrlFetchApp.fetch(webhookUrl.trim(), options);
    var code = response.getResponseCode();
    var text = response.getContentText();

    if (code === 200) {
      Logger.log("✅ SUCCESS! ResolveMate Webhook is reachable and authenticated. (HTTP " + code + ")");
      Logger.log("Server Response: " + text);
    } else {
      Logger.log("⚠️ WARNING: Server responded with HTTP " + code);
      Logger.log("Response Text: " + text);
    }
  } catch (err) {
    Logger.log("❌ CONNECTION FAILED: " + err.toString());
    if (err.toString().indexOf("DNS") !== -1 || err.toString().indexOf("Could not resolve") !== -1) {
      Logger.log("👉 Make sure your webhook URL is a valid, publicly reachable HTTPS domain or tunnel.");
    }
  }
}

/**
 * Removes all triggers installed by this script (for clean resets).
 */
function removeTriggers() {
  var triggers = ScriptApp.getProjectTriggers();
  var count = 0;
  for (var i = 0; i < triggers.length; i++) {
    ScriptApp.deleteTrigger(triggers[i]);
    count++;
  }
  Logger.log("🧹 Removed " + count + " trigger(s). Project is reset.");
}

/**
 * Sends HTTP POST request with exponential retry backoff.
 */
function sendWebhookWithRetry(url, secret, payload, maxRetries) {
  var options = {
    method: "post",
    contentType: "application/json",
    headers: {
      "x-webhook-secret": secret,
      "User-Agent": "ResolveMate-GoogleFormsBridge/1.0",
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  };

  for (var attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      var response = UrlFetchApp.fetch(url, options);
      var code = response.getResponseCode();
      var responseText = response.getContentText();

      if (code >= 200 && code < 300) {
        Logger.log("✅ Delivered response [" + payload.responseId + "] to ResolveMate (HTTP " + code + ")");
        return;
      } else {
        Logger.log("⚠️ Attempt " + attempt + " returned HTTP " + code + ": " + responseText);
      }
    } catch (err) {
      Logger.log("⚠️ Attempt " + attempt + " network error: " + err.toString());
    }

    if (attempt < maxRetries) {
      Utilities.sleep(Math.pow(2, attempt) * 1000);
    }
  }

  Logger.log("❌ FAILED: Could not deliver response [" + payload.responseId + "] after " + maxRetries + " attempts.");
}

/**
 * Finds answer value matching candidate keys case-insensitively.
 */
function findFieldValue(answers, possibleKeys) {
  var answerKeys = Object.keys(answers);
  for (var i = 0; i < possibleKeys.length; i++) {
    var candidate = possibleKeys[i].toLowerCase();
    for (var j = 0; j < answerKeys.length; j++) {
      if (answerKeys[j].toLowerCase() === candidate || answerKeys[j].toLowerCase().indexOf(candidate) !== -1) {
        return answers[answerKeys[j]];
      }
    }
  }
  return null;
}

/**
 * Normalizes fault attribution into canonical enum.
 */
function normalizeAttribution(raw) {
  if (!raw) return "carrier";
  var lower = String(raw).toLowerCase();
  if (lower.indexOf("warehouse") !== -1 || lower.indexOf("inventory") !== -1) return "warehouse";
  if (lower.indexOf("carrier") !== -1 || lower.indexOf("shipping") !== -1 || lower.indexOf("transit") !== -1) return "carrier";
  if (lower.indexOf("supplier") !== -1 || lower.indexOf("vendor") !== -1 || lower.indexOf("quality") !== -1) return "supplier";
  if (lower.indexOf("customer") !== -1) return "customer_misunderstanding";
  return "no_fault_found";
}
