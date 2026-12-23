/** Turn a chmod number such as "754" into "rwxr-xr--". */
export const letters = (mode: string): string =>
  [...mode]
    .map((digit) => [4, 2, 1].map((bit, i) => (Number(digit) & bit ? "rwx"[i] : "-")).join(""))
    .join("")
