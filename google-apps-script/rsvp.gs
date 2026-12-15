/**
 * Google Apps Script — Penyimpanan Gratis Formulir Ucapan & Kehadiran (RSVP)
 *
 * Cara Pasang (2 menit):
 * 1. Buat Google Sheet baru di https://sheets.new
 * 2. Klik menu Extensions -> Apps Script
 * 3. Tempel seluruh kode ini lalu Simpan
 * 4. Klik Deploy -> New deployment -> Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin Web App URL dan tempel di kolom "Google Apps Script Webhook URL" pada Builder!
 */

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('RSVP');
  if (!sheet) {
    sheet = ss.insertSheet('RSVP');
    sheet.appendRow(['Timestamp', 'Slug', 'Name', 'Status', 'Guests', 'Message', 'TimeLabel']);
  }
  return sheet;
}

function doGet(e) {
  var slug = (e && e.parameter && e.parameter.slug) ? e.parameter.slug : '';
  var sheet = getOrCreateSheet();
  var rows = sheet.getDataRange().getValues();
  var wishes = [];

  for (var i = rows.length - 1; i >= 1; i--) {
    var row = rows[i];
    if (!slug || String(row[1]) === slug) {
      wishes.push({
        slug: row[1],
        name: row[2],
        status: row[3],
        guests: String(row[4] || '1'),
        message: row[5],
        time: row[6] || ''
      });
    }
  }

  return ContentService
    .createTextOutput(JSON.stringify({ wishes: wishes }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data = JSON.parse(e.postData.contents || '{}');
  var sheet = getOrCreateSheet();
  sheet.appendRow([
    new Date(),
    data.slug || 'default',
    data.name || 'Tamu',
    data.status || 'Hadir',
    data.guests || '1',
    data.message || '',
    data.time || ''
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
