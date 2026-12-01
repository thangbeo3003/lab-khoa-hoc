export const samples = {
  Cl: { masses: [35, 37], initial: [75, 25] },
  Cu: { masses: [63, 65], initial: [70, 30] },
  Mg: { masses: [24, 25, 26], initial: [80, 10, 10] },
};
export const iodineSample = { masses: [127, 131], initial: [50, 50] };
export const format = value => value.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
export function measure(element, fractions) {
  const masses = (element === 'I' ? iodineSample : samples[element])?.masses;
  if (!masses || fractions.length !== masses.length || !fractions.every(x => Number.isInteger(x) && x >= 0 && x <= 100)
      || fractions.reduce((a,b) => a+b, 0) !== 100) throw new RangeError('Thành phần mẫu chưa hợp lệ');
  const mean = masses.reduce((sum, mass, i) => sum + mass * fractions[i], 0) / 100;
  return { element, fractions: [...fractions], masses: [...masses], mean };
}
export function sameSample(row, element, fractions) {
  return row.element === element && row.fractions.every((x,i) => x === fractions[i]);
}
