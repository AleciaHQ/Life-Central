const TZ = 'America/Jamaica';
const part = (o: Intl.DateTimeFormatOptions, d = new Date()) =>
  new Intl.DateTimeFormat('en-JM', { timeZone: TZ, ...o }).format(d);

export const today = () => part({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const isWeekend = () => ['Saturday', 'Sunday'].includes(part({ weekday: 'long' }));
export const hour = () => Number(part({ hour: 'numeric', hourCycle: 'h23' }));
export const greeting = () => (hour() < 12 ? 'Good morning' : hour() < 18 ? 'Good afternoon' : 'Good evening');
export const todayISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
export const weekdayOf = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
