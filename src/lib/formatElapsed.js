export function formatElapsed(ms) {
  const safe = ms > 0 ? ms : 0;
  const minutes = Math.floor(safe / 60000) % 60;
  const seconds = Math.floor(safe / 1000) % 60;
  const hundredths = Math.floor(safe / 10) % 100;

  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(seconds).padStart(2, '0') +
    '.' +
    String(hundredths).padStart(2, '0')
  );
}
