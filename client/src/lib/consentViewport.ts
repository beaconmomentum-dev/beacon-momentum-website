/**
 * While the analytics banner is open, page scrolling moves into
 * `.beacon-app-scroll`. These helpers keep `window.scrollTo` / `window.scroll`
 * aimed at that region so existing pages still reach the top.
 */
export function toScrollOptions(args: readonly unknown[]): ScrollToOptions {
  const [first, second] = args;
  if (typeof first === "number") {
    return {
      left: first,
      top: typeof second === "number" ? second : 0,
    };
  }
  if (typeof first === "object" && first !== null) {
    return first as ScrollToOptions;
  }
  return { left: 0, top: 0 };
}
