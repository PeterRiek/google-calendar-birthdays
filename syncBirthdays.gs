const CALENDAR_NAME = 'Birthdays';
const EVENT_TITLE_SUFFIX = "'s Birthday";
const MAX_CONTACT_COUNT = 350;
const YEARS_AHEAD = 3;

const properties = PropertiesService.getScriptProperties();

function getProp(key, fallback) {
  const value = properties.getProperty(key);
  if (value !== null) return value;
  properties.setProperty(key, String(fallback));
  return String(fallback);
}

function getCalendarName() {
  return getProp('CALENDAR_NAME', CALENDAR_NAME);
}

function getEventTitleSuffix() {
  return getProp('EVENT_TITLE_SUFFIX', EVENT_TITLE_SUFFIX);
}

function getMaxContactCount() {
  return Number(getProp('MAX_CONTACT_COUNT', MAX_CONTACT_COUNT));
}

function getYearsAhead() {
  return Number(getProp('YEARS_AHEAD', YEARS_AHEAD));
}

function syncBirthdaysToCalendar() {
  const calendar = getOrCreateCalendar(getCalendarName());

  const pageSize = getMaxContactCount();
  const resourceName = 'people/me';
  const personFields = 'names,birthdays';

  const response = People.People.Connections.list(resourceName, {
    pageSize: pageSize,
    personFields: personFields
  });

  const connections = response.connections;

  if (!connections || connections.length === 0) {
    console.log('No contacts with birthdays found.');
    return;
  }

  const currentYear = new Date().getFullYear();
  const yearsAhead = getYearsAhead();
  const targetYears = [];
  for (let i = 0; i < yearsAhead; i++) {
    targetYears.push(currentYear + i);
  }

  // Pull all existing events across the full range once, so we can validate against them
  const rangeStart = new Date(currentYear, 0, 1);
  const rangeEnd = new Date(currentYear + yearsAhead - 1, 11, 31, 23, 59, 59);
  const existingEvents = calendar.getEvents(rangeStart, rangeEnd);

  connections.forEach(contact => {
    if (!contact.names || !contact.birthdays || !contact.birthdays[0].date) return;

    const date = contact.birthdays[0].date;
    if (!date.month || !date.day) return; // skip incomplete birthday entries

    const name = contact.names[0].displayName;
    const eventTitle = `${name}${getEventTitleSuffix()}`;

    const contactEvents = existingEvents.filter(e => e.getTitle() === eventTitle);

    targetYears.forEach(year => {
      const birthdayDate = new Date(year, date.month - 1, date.day);
      const matchesForYear = contactEvents.filter(e => isSameDay(e.getAllDayStartDate(), birthdayDate));

      if (matchesForYear.length === 0) {
        calendar.createAllDayEvent(eventTitle, birthdayDate);
        console.log(`Created birthday event for: ${name} on ${birthdayDate.toDateString()}`);
        return;
      }

      matchesForYear.slice(1).forEach(event => {
        event.deleteEvent();
        console.log(`Removed duplicate birthday event for: ${name} on ${birthdayDate.toDateString()}`);
      });
    });

    const validDates = targetYears.map(year => new Date(year, date.month - 1, date.day));
    contactEvents.forEach(event => {
      const start = event.getAllDayStartDate();
      const stillValid = validDates.some(d => isSameDay(d, start));
      if (!stillValid) {
        event.deleteEvent();
        console.log(`Removed outdated birthday event for: ${name} on ${start.toDateString()}`);
      }
    });
  });
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function getOrCreateCalendar(calendarName) {
  let calendar = CalendarApp.getCalendarsByName(calendarName)[0];
  if (!calendar) {
    calendar = CalendarApp.createCalendar(calendarName);
    console.log(`Created calendar ${calendarName}`);
  }
  return calendar;
}
