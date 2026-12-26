// The anime eye's outline. `shut` goes from 0 (open) to 1 (closed).
export function eyelidPath(shut: number) {
  const at = (open: number, closed: number) => +(open + (closed - open) * shut).toFixed(2);
  return `M-47 6Q-32 ${at(-33, 35)} ${at(8, 2)} ${at(-35, 37)}Q${at(40, 36)} ${at(-32, 35)} 46 4Q36 35 2 37Q-34 35 -47 6Z`;
}
