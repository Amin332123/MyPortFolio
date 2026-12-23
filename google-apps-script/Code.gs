/**
 * Portfolio contact form backend — Google Sheet log + instant email.
 *
 * One endpoint does both jobs:
 *   1. Appends every message as a row in the "Messages" sheet (the log).
 *   2. Emails it instantly to NOTIFY_EMAIL, with Reply-To set to the sender,
 *      so hitting "Reply" in Gmail answers the recruiter directly.
 *
 * Setup: see docs/contact-form-setup.md
 * Deploy as: Web app · Execute as: Me · Who has access: Anyone
 */

var NOTIFY_EMAIL = "mohamedaminerahmani6@gmail.com";
var SHEET_NAME = "Messages";
var HEADERS = ["Received at", "Name", "Email", "Message", "Source", "Status"];

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || "{}");

    // Honeypot: the hidden "company" field is only filled by bots.
    // Pretend success so the bot learns nothing, store nothing.
    if (data.company) return json_({ ok: true });

    var name = clean_(data.name, 100);
    var email = clean_(data.email, 150);
    var message = clean_(data.message, 4000);
    var source = clean_(data.source, 60) || "portfolio-contact-form";

    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json_({ ok: false, error: "invalid_fields" });
    }

    var now = new Date();
    var sheet = getSheet_();
    sheet.appendRow([now, name, email, message, source, "New"]);

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: email,
      subject: "Portfolio contact — " + name,
      body:
        "New message from your portfolio contact form.\n\n" +
        "Name:    " + name + "\n" +
        "Email:   " + email + "\n" +
        "Date:    " + now.toISOString() + "\n\n" +
        "Message:\n" + message + "\n\n" +
        "— Logged in your Google Sheet (Messages tab). " +
        "Just hit Reply to answer " + name + " directly.",
    });

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** Lets you sanity-check the deployment by opening the URL in a browser. */
function doGet() {
  return json_({ ok: true, service: "portfolio-contact", status: "alive" });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, HEADERS.length, 180);
    sheet.setColumnWidth(4, 480);
  }
  return sheet;
}

function clean_(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
