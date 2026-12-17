import { describe, expect, it } from "vitest";
import { ARCHIVED_FIELD_NOTE_06 } from "../../../archive/community-build-award-2026-12-06/fieldNote06";
import { DIGITAL_RAMP_UP_FIELD_NOTES, findDigitalRampUpFieldNote } from "./digitalRampUpFieldNotes";

describe("Digital Ramp-Up Field Notes", () => {
  it("keeps eight public notes with stable numbers after note 06 left the series", () => {
    expect(DIGITAL_RAMP_UP_FIELD_NOTES).toHaveLength(8);
    expect(DIGITAL_RAMP_UP_FIELD_NOTES.map((note) => note.number)).toEqual([
      "01",
      "02",
      "03",
      "04",
      "05",
      "07",
      "08",
      "09",
    ]);
    expect(new Set(DIGITAL_RAMP_UP_FIELD_NOTES.map((note) => note.slug)).size).toBe(8);
    expect(DIGITAL_RAMP_UP_FIELD_NOTES.every((note) => note.image.startsWith("/images/field-notes/"))).toBe(true);
    expect(DIGITAL_RAMP_UP_FIELD_NOTES.every((note) => note.alt.length > 30 && note.ctaHref.startsWith("/"))).toBe(true);
    expect(findDigitalRampUpFieldNote("proof-before-output")?.number).toBe("03");
    expect(findDigitalRampUpFieldNote("the-question-behind-an-ai-answer")?.number).toBe("07");
    expect(findDigitalRampUpFieldNote("when-the-system-cannot-verify-itself-it-pauses")?.number).toBe("08");
    expect(findDigitalRampUpFieldNote("before-a-breakthrough-becomes-a-buy")?.number).toBe("09");
    expect(findDigitalRampUpFieldNote("before-a-breakthrough-becomes-a-buy")?.body).toContain("Four questions before you spend your attention");
    expect(findDigitalRampUpFieldNote(ARCHIVED_FIELD_NOTE_06.slug)).toBeUndefined();
    expect(ARCHIVED_FIELD_NOTE_06.number).toBe("06");
    expect(ARCHIVED_FIELD_NOTE_06.slug).toBe("chance-first-purpose-after-selection");
  });

  it("keeps previous and next indexes contiguous across the removed note", () => {
    DIGITAL_RAMP_UP_FIELD_NOTES.forEach((note, index) => {
      const current = DIGITAL_RAMP_UP_FIELD_NOTES.findIndex((item) => item.slug === note.slug);
      const previous = DIGITAL_RAMP_UP_FIELD_NOTES[current - 1];
      const next = DIGITAL_RAMP_UP_FIELD_NOTES[current + 1];
      expect(current).toBe(index);
      if (index === 0) expect(previous).toBeUndefined();
      else expect(previous?.slug).toBe(DIGITAL_RAMP_UP_FIELD_NOTES[index - 1]?.slug);
      if (index === DIGITAL_RAMP_UP_FIELD_NOTES.length - 1) expect(next).toBeUndefined();
      else expect(next?.number).toBe(DIGITAL_RAMP_UP_FIELD_NOTES[index + 1]?.number);
    });

    const door = DIGITAL_RAMP_UP_FIELD_NOTES.findIndex((note) => note.slug === "choose-the-right-door");
    expect(DIGITAL_RAMP_UP_FIELD_NOTES[door]?.number).toBe("05");
    expect(DIGITAL_RAMP_UP_FIELD_NOTES[door - 1]?.number).toBe("04");
    expect(DIGITAL_RAMP_UP_FIELD_NOTES[door + 1]?.number).toBe("07");
    expect(DIGITAL_RAMP_UP_FIELD_NOTES[door + 1]?.slug).toBe("the-question-behind-an-ai-answer");
    expect(DIGITAL_RAMP_UP_FIELD_NOTES.at(-1)?.slug).toBe("before-a-breakthrough-becomes-a-buy");
    expect(DIGITAL_RAMP_UP_FIELD_NOTES[DIGITAL_RAMP_UP_FIELD_NOTES.length]).toBeUndefined();
  });

  it("excludes internal-only source paths from the public notes", () => {
    expect(DIGITAL_RAMP_UP_FIELD_NOTES.every((note) => !note.body.includes("./BEACON_"))).toBe(true);
    expect(DIGITAL_RAMP_UP_FIELD_NOTES.every((note) => !note.isFrameworkNote)).toBe(true);
  });
});
