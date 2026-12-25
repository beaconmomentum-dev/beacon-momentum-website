#!/usr/bin/env node
/**
 * Build WebVTT caption files for the four August Signal narrations that
 * currently 404. Timing is proportional to the published MP3 duration.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const JOBS = [
  {
    id: "the-ai-check-kite",
    voiceover: "content/video-scripts/02-ai-check-kite-voiceover.txt",
  },
  {
    id: "65-percent-of-founders",
    voiceover: "content/video-scripts/03-65-percent-founders-voiceover.txt",
  },
  {
    id: "the-collective-illusion",
    voiceover: "content/video-scripts/04-collective-illusion-voiceover.txt",
  },
  {
    id: "300000-empty-seats",
    voiceover: "content/video-scripts/05-300k-empty-seats-voiceover.txt",
  },
];

function durationSeconds(mp3Path) {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", mp3Path],
    { encoding: "utf8" },
  );
  return Number(out.trim());
}

function stamp(seconds) {
  const clamped = Math.max(0, seconds);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${s.toFixed(3).padStart(6, "0")}`;
}

function cuesFromText(text, duration) {
  const sentences = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  const weights = sentences.map((sentence) => Math.max(sentence.length, 12));
  const total = weights.reduce((sum, value) => sum + value, 0);
  let cursor = 0;
  return sentences.map((sentence, index) => {
    const span = (weights[index] / total) * duration;
    const start = cursor;
    const end = index === sentences.length - 1 ? duration : cursor + span;
    cursor = end;
    return `${index + 1}\n${stamp(start)} --> ${stamp(end)}\n${sentence}\n`;
  });
}

for (const job of JOBS) {
  const mp3 = path.join(ROOT, "client", "public", "audio", "august", `${job.id}.mp3`);
  const voiceover = fs.readFileSync(path.join(ROOT, job.voiceover), "utf8");
  const duration = durationSeconds(mp3);
  const vtt = `WEBVTT\n\n${cuesFromText(voiceover, duration).join("\n")}`;
  const captionPath = path.join(ROOT, "client", "public", "audio", "august", "captions", `${job.id}.vtt`);
  const transcriptPath = path.join(ROOT, "client", "public", "audio", "august", "transcripts", `${job.id}.txt`);
  fs.writeFileSync(captionPath, vtt);
  fs.writeFileSync(transcriptPath, voiceover.trim() + "\n");
  console.log(`[captions] ${job.id} ${duration.toFixed(1)}s`);
}
