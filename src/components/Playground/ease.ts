/** The same curves GSAP uses. Each turns "how much time has passed" (0 to 1) into "how far along" (0 to 1). */
export const eases = {
  none: (t: number) => t,
  "power2.out": (t: number) => 1 - (1 - t) ** 3,
  "power2.in": (t: number) => t ** 3,
  "power2.inOut": (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
  "back.out(1.7)": (t: number) => 1 + (t - 1) ** 2 * (2.7 * (t - 1) + 1.7),
  "elastic.out": (t: number) =>
    t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin(((t - 0.075) * 2 * Math.PI) / 0.3) + 1,
  "bounce.out": (t: number) => {
    if (t < 1 / 2.75) return 7.5625 * t * t
    if (t < 2 / 2.75) return 7.5625 * (t - 1.5 / 2.75) ** 2 + 0.75
    if (t < 2.5 / 2.75) return 7.5625 * (t - 2.25 / 2.75) ** 2 + 0.9375
    return 7.5625 * (t - 2.625 / 2.75) ** 2 + 0.984375
  },
}

export type Ease = keyof typeof eases

export const positions = ["", "-=0.3", "<", "+=0.2"] as const
export type Position = (typeof positions)[number]

/** Start times of three half-second animations in a timeline, when only the second is given a position. */
export function startTimes(position: Position): number[] {
  const second = { "": 0.5, "-=0.3": 0.2, "<": 0, "+=0.2": 0.7 }[position]
  return [0, second, Math.max(0.5, second + 0.5)]
}
