import availability from "@shared/watchClassAvailability.json";

type ClassKey = keyof typeof availability;

export default function WatchClassEntry({
  classKey,
  lang,
}: {
  classKey: ClassKey;
  lang: "en" | "es";
}) {
  const titles: Record<ClassKey, string> = {
    buildYourOwnBacktestingBot: "Build Your Own Backtesting Bot",
    oneWeekOneOffer: "One Week, One Offer",
    operatingSystem: "Your One-Person Operating System",
  };
  const slugs: Record<ClassKey, string> = {
    buildYourOwnBacktestingBot: "backtesting-bot",
    oneWeekOneOffer: "one-week-one-offer",
    operatingSystem: "operating-system",
  };
  const state = availability[classKey];
  const title = titles[classKey];
  const primaryReady = state[lang];
  let label: string;
  if (lang === "es") {
    if (state.es && state.en) label = "disponible ahora, en inglés y en español";
    else if (state.es) label = "disponible ahora en español";
    else if (state.en) label = "disponible ahora (en inglés)";
    else label = "";
  } else {
    if (state.en && state.es) label = "ready now, in English and Spanish";
    else if (state.en) label = "ready now";
    else if (state.es) label = "ready now in Spanish";
    else label = "";
  }
  const slug = slugs[classKey];
  const path =
    lang === "es" && state.es
      ? "/classes/" + slug + "/es"
      : classKey === "buildYourOwnBacktestingBot"
        ? "/classes/backtesting-bot/open"
        : "/classes/" + slug;
  if (!state.en && !state.es) return <li>{title}</li>;
  return (
    <li>
      <a
        href={"https://beaconcommunity.net" + (primaryReady || state.en ? path : "/classes/" + slug + "/es")}
        style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: "0.18em" }}
      >
        {title}: {label}
      </a>
    </li>
  );
}
