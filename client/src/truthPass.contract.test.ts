import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = path.resolve(import.meta.dirname, "../..");
const source = (relativePath: string) => readFileSync(path.join(projectRoot, relativePath), "utf8");

const membershipPages = [
  "client/src/pages/TheWatchPage.tsx",
  "client/src/pages/PricingPage.tsx",
  "client/src/pages/PillarPage.tsx",
  "client/src/pages/TheWatchCheckoutPage.tsx",
];

describe("Watch truth pass", () => {
  it("does not reintroduce retired Watch promises", () => {
    for (const page of membershipPages) {
      const content = source(page);
      for (const phrase of ["Weekly live mentor", "retreat access", "cohort check-ins", "editorial brief"]) {
        expect(content, `${page} still contains “${phrase}”`).not.toContain(phrase);
      }
      expect(content, page).not.toContain("Watch Brief Premium");
    }
  });

  it("does not describe Beacon Trading as a simulation or as artificial capital", () => {
    for (const page of [
      "client/src/components/SharedFooter.tsx",
      "client/src/pages/BeaconTradingPage.tsx",
      "client/src/pages/CompanyPage.tsx",
    ]) {
      const content = source(page);
      expect(content, page).not.toMatch(/simulat/i);
      expect(content, page).not.toMatch(/artificial capital/i);
    }
  });

  it("states the company line in the shared footer", () => {
    const footer = source("client/src/components/SharedFooter.tsx");
    expect(footer).toContain("BEACON_BUSINESS_LINE");
    expect(footer).toContain("COMPANY_LINE.slice(COMPANY_NAME.length)");
    expect(source("shared/businessIdentity.ts")).toContain(
      "Beacon Momentum LLC is a Wyoming company run by Bob Burr from his home AI lab in Cheshire, Massachusetts. Its sites are Beacon Momentum, Beacon Labs, Beacon Trading, Beacon Community, Trusted Internet Marketing, Digital Grandpa (Bob Burr's pen name) and Hollow Threads.",
    );
    expect(footer).toContain('href="https://beaconmomentum.com/"');
    expect(footer).toContain("Beacon Trading — trading education and practice");
    expect(footer).toContain("Education & practice boundary");
  });

  it("labels class presenters as AI and drops human-mentor claims", () => {
    const presenterLine =
      "An AI presenter for Beacon classes. Lessons are written and reviewed at Beacon's lab in Cheshire, Massachusetts.";
    const pillar = source("client/src/pages/PillarPage.tsx");
    const trading = source("client/src/pages/BeaconTradingPage.tsx");
    const watch = source("client/src/pages/TheWatchPage.tsx");
    const disclaimer = source("client/src/pages/DisclaimerPage.tsx");
    const terms = source("client/src/pages/TermsPage.tsx");

    expect(pillar).toContain("Your class presenters");
    expect(pillar).toContain(presenterLine);
    for (const name of ["Marcus Cole", "Elena Voss", "Dante Rivera"]) {
      expect(pillar).toContain(name);
    }
    expect(pillar).not.toContain("Beacon Life Guide");
    expect(pillar).not.toContain("two years documenting");
    expect(trading).toContain("Your class presenters");
    expect(trading).toContain(presenterLine);
    expect(trading).not.toContain("Your Mentor");
    expect(trading).not.toContain("decade of working-class");
    expect(watch).toContain("Carlos, an AI presenter");
    expect(watch).toContain(presenterLine);
    expect(disclaimer).toContain("AI presenters, not people");
    expect(disclaimer).not.toContain("coaches and mentors");
    expect(terms).toContain("lessons from AI presenters");
    expect(terms).not.toContain("coaching frameworks");
  });

  it("drops retired Beacon Trading prices and the scholarship unit cap", () => {
    const trading = source("client/src/pages/BeaconTradingPage.tsx");
    expect(trading).not.toMatch(/\$97\b/);
    expect(trading).not.toMatch(/\$797\b/);
    expect(trading).not.toMatch(/10,000/);
    expect(trading).not.toMatch(/[Ss]cholarship/);
    expect(trading).toContain('href="https://beacontrading.ai"');
    expect(trading).toContain("where the current prices are listed");
  });

  it("does not mention an Execution Sprint", () => {
    for (const page of [
      ...membershipPages,
      "client/src/pages/BeaconTradingPage.tsx",
      "client/src/pages/TheWatchPage.tsx",
      "client/src/index.css",
    ]) {
      expect(source(page), page).not.toMatch(/execution sprint/i);
    }
  });

  it("keeps the Watch classes block honest about what is ready", () => {
    const watch = source("client/src/pages/TheWatchPage.tsx");
    expect(watch).toContain("Classes included");
    expect(watch).toContain('<WatchClassEntry classKey="buildYourOwnBacktestingBot" lang="en" />');
    expect(watch).toContain("Six video classes are part of The Watch. All six are ready now:");
    expect(watch).toContain('<WatchClassEntry classKey="oneWeekOneOffer" lang="en" />');
    expect(watch).toContain("AI at Work Without Losing Your Judgment: ready now, in English and Spanish");
    expect(watch).toContain("The Transition Map: Starting Over With a Plan: ready now, in English and Spanish");
    expect(watch).toContain("Be Found and Trusted Online: ready now, in English and Spanish");
    expect(watch).toContain('<WatchClassEntry classKey="operatingSystem" lang="en" />');
    const availability = JSON.parse(source("shared/watchClassAvailability.json"));
    for (const key of ["buildYourOwnBacktestingBot", "oneWeekOneOffer", "operatingSystem"]) {
      expect(availability[key]).toEqual({ en: true, es: true });
    }
    expect(watch).not.toContain("coming December");
    expect(watch).not.toContain("Four more are planned through April");
    expect(watch).not.toMatch(/coming (January|February|March|April)/);
    expect(watch).toContain(
      "Bob answers on video, as his AI avatar with his own cloned voice. He approves every word.",
    );
    expect(watch).toContain(
      "Harbor Guide, Beacon's AI guide, answers new posts so nobody posts into silence. It is an AI, and it says so.",
    );
  });
});
