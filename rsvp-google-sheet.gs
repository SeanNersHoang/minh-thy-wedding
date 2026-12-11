/**
 * Optional Google Sheets RSVP Receiver (100% Free!)
 * -------------------------------------------------------------------------
 * 1. Create a new Google Sheet (e.g. "Minh & Thy Wedding RSVPs").
 * 2. Open Extensions -> Apps Script.
 * 3. Delete any starter code, paste this file, and save.
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Copy the Web App URL (ends with /exec) and paste it into
 *    js/data.js -> config.rsvp.endpoint
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  // Add header row automatically if sheet is empty
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp',
      'Language',
      'Full Name',
      'Contact',
      'Attending',
      'Party Size',
      'Additional Guests',
      'Events',
      'Dietary Notes',
      'Song Request / Note'
    ]);
  }

  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.language || 'en',
    data.fullName || '',
    data.contact || '',
    data.attending || '',
    data.partySize || '',
    data.guestNames || '',
    data.events || '',
    data.dietary || '',
    data.songNote || ''
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
