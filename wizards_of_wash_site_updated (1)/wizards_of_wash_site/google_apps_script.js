/** Wizards of Wash Booking → Google Calendar (Apps Script)
 * Steps:
 * 1) In Google Drive: New → More → Apps Script
 * 2) Paste this file and save.
 * 3) (Optional) Set CALENDAR_ID to a specific calendar, or leave '' for your primary.
 * 4) Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone with the link
 * 5) Copy the Web app URL and paste it into script.js as BOOKING_WEBHOOK_URL.
 */
const CALENDAR_ID = ''; // leave '' for primary calendar

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const start = toDateTime(data.date, data.time);
    const hours = Number(data.hours || 2);
    const end = new Date(start.getTime() + hours*60*60*1000);

    const title = `Detail: ${data.packageTitle || 'Package'}`;
    const location = formatAddress(data.address);
    const description = [
      `Package: ${data.packageTitle} (starting at $${data.startPrice})`,
      `Address: ${location}`,
      `Submitted: ${new Date().toLocaleString()}`
    ].join('\\n');

    const cal = CALENDAR_ID ? CalendarApp.getCalendarById(CALENDAR_ID) : CalendarApp.getDefaultCalendar();
    const event = cal.createEvent(title, start, end, {location, description});

    return ContentService.createTextOutput(JSON.stringify({status:'ok', eventId: event.getId()}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({status:'error', message: String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function toDateTime(dateStr, timeStr){
  const [y,m,d] = dateStr.split('-').map(Number);
  let [hhmm,ampm] = timeStr.split(' ');
  let [hh,mm] = hhmm.split(':').map(Number);
  if(ampm === 'PM' && hh < 12) hh += 12;
  if(ampm === 'AM' && hh === 12) hh = 0;
  return new Date(y, m-1, d, hh, mm || 0, 0);
}

function formatAddress(a){
  if(!a) return '';
  const parts = [a.line1, a.line2, a.city, a.state, a.zip].filter(Boolean);
  return parts.join(', ');
}
