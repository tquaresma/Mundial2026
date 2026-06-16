export function formatKickoff(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleString('pt-PT', {
    weekday: 'short', day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon',
  });
}
