/**
 * Google Apps Script that receives website leads, adds them to this sheet and emails you each one.
 * Lives in the sheet (Extensions > Apps Script), or as its own project at script.google.com with
 * SHEET_ID (from the sheet's link) set in Script Properties. This file is the copy for the repo.
 *
 * 1. Paste this in, save, run setup() once and allow it.
 * 2. Project Settings > Script Properties: copy LEADS_SHEET_SECRET.
 * 3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 4. Put the web app URL and the secret in the site's settings as
 *    LEADS_SHEET_URL and LEADS_SHEET_SECRET. Never write them in this repo.
 *
 * Alerts go to the Google account that ran setup(). To change that, edit LEADS_EMAIL_TO in
 * Script Properties (several addresses: separate with commas).
 */

const SHEET_NAME = "Leads";
const HEADERS = ["Time", "Name", "Contact", "Company", "Calls a day", "Message", "Page", "Source", "Status"];
const FIELDS = ["name", "contact", "company", "calls", "message", "page", "source"];

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SHEET_ID")) {
    props.setProperty("SHEET_ID", SpreadsheetApp.getActiveSpreadsheet().getId());
  }
  if (!props.getProperty("LEADS_SHEET_SECRET")) {
    props.setProperty("LEADS_SHEET_SECRET", (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""));
  }
  if (!props.getProperty("LEADS_EMAIL_TO")) {
    props.setProperty("LEADS_EMAIL_TO", Session.getEffectiveUser().getEmail());
  }
  leadsSheet_();
}

function doPost(e) {
  try {
    const lead = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty("LEADS_SHEET_SECRET");
    if (!secret || lead.secret !== secret) return reply_({ ok: false, error: "not allowed" });
    // Either one is enough: the lead has reached us.
    const saved = attempt_(() => addLead_(lead));
    const emailed = attempt_(() => emailLead_(lead, saved));
    return reply_(saved || emailed ? { ok: true } : { ok: false, error: "could not save" });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: "could not save" });
  }
}

function addLead_(lead) {
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const row = [new Date()].concat(FIELDS.map((field) => asText_(lead[field])), ["New"]);
    const sheet = leadsSheet_();
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function attempt_(job) {
  try {
    job();
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

function emailLead_(lead, saved) {
  const to = PropertiesService.getScriptProperties().getProperty("LEADS_EMAIL_TO");
  if (!to) throw new Error("LEADS_EMAIL_TO is empty");
  const plain = (field) => String(lead[field] == null ? "" : lead[field]).slice(0, 5000);
  const lines = FIELDS.filter((field) => plain(field)).map((field) => field + ": " + plain(field));
  if (!saved) lines.unshift("NOT saved in the sheet, please add it by hand.", "");
  const mail = {
    to: to,
    subject: "New lead: " + plain("name").replace(/\s+/g, " ").slice(0, 100),
    body: lines.join("\n"),
    name: "Minions.AI Website",
  };
  const contact = plain("contact").trim();
  if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(contact)) mail.replyTo = contact;
  MailApp.sendEmail(mail);
}

/** The leading ' keeps the 0 in 017..., and stops a visitor's text from running as a formula. */
function asText_(value) {
  const text = String(value == null ? "" : value).slice(0, 5000);
  return text ? "'" + text : "";
}

function leadsSheet_() {
  const book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SHEET_ID"));
  const found = book.getSheetByName(SHEET_NAME);
  if (found) return found;
  const sheet = book.insertSheet(SHEET_NAME, 0);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
  sheet.setFrozenRows(1);
  return sheet;
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
