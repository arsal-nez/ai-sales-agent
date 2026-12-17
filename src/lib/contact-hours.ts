const CONTACT_START_HOUR = 9;
const CONTACT_END_HOUR = 20;
const TIMEZONE = "Asia/Kolkata";

export function isWithinContactHours(date: Date = new Date()): boolean {
  const istTime = new Date(
    date.toLocaleString("en-US", { timeZone: TIMEZONE })
  );
  const hour = istTime.getHours();
  return hour >= CONTACT_START_HOUR && hour < CONTACT_END_HOUR;
}

export function getNextContactWindow(from: Date = new Date()): Date {
  const ist = new Date(from.toLocaleString("en-US", { timeZone: TIMEZONE }));
  const hour = ist.getHours();

  if (hour < CONTACT_START_HOUR) {
    ist.setHours(CONTACT_START_HOUR, 0, 0, 0);
  } else if (hour >= CONTACT_END_HOUR) {
    ist.setDate(ist.getDate() + 1);
    ist.setHours(CONTACT_START_HOUR, 0, 0, 0);
  }

  return ist;
}

export function getContactHoursConfig() {
  return {
    startHour: CONTACT_START_HOUR,
    endHour: CONTACT_END_HOUR,
    timezone: TIMEZONE,
  };
}
