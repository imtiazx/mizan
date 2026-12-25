// Writes formulas as MathML, which every current browser can draw without a library.

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** A symbol such as p or n. */
export const v = (s: string) => `<mi>${esc(s)}</mi>`;
/** A number. */
export const num = (s: string | number) => `<mn>${esc(String(s))}</mn>`;
/** An operator such as + or =. */
export const op = (s: string) => `<mo>${esc(s)}</mo>`;
/** Plain words inside a formula. */
export const t = (s: string) => `<mtext>${esc(s)}</mtext>`;
export const row = (...x: string[]) => `<mrow>${x.join("")}</mrow>`;
export const frac = (a: string, b: string) => `<mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`;
export const sup = (a: string, b: string) => `<msup><mrow>${a}</mrow><mrow>${b}</mrow></msup>`;
export const sub = (a: string, b: string) => `<msub><mrow>${a}</mrow><mrow>${b}</mrow></msub>`;
export const sqrt = (a: string) => `<msqrt>${a}</msqrt>`;
export const sum = (under: string, over = "") => over ? `<munderover><mo>∑</mo><mrow>${under}</mrow><mrow>${over}</mrow></munderover>` : `<munder><mo>∑</mo><mrow>${under}</mrow></munder>`;
export const abs = (a: string) => `<mrow><mo>|</mo>${a}<mo>|</mo></mrow>`;
export const par = (a: string) => `<mrow><mo>(</mo>${a}<mo>)</mo></mrow>`;
export const math = (...x: string[]) => `<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow>${x.join("")}</mrow></math>`;
export const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
export const fix = (x: number, d = 2) => x.toFixed(d);
/** n over i, the number of ways to pick i out of n. Drawn without a line. */
export const over = (a: string, b: string) => `<mfrac linethickness="0"><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`;
