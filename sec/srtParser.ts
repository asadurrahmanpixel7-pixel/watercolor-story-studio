export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface SubtitleBlock {
  index: number;
  startSec: number;
  endSec: number;
  text: string;
  words: WordTiming[];
}

const timeToSeconds = (timeStr: string): number => {
  const [hms, ms] = timeStr.trim().split(',');
  const [hours, minutes, seconds] = hms.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds + Number(ms) / 1000;
};

export const parseSrtWithWordTimings = (srtContent: string): SubtitleBlock[] => {
  const rawBlocks = srtContent.trim().replace(/\r\n/g, '\n').split(/\n\n+/);

  return rawBlocks
    .map((block) => {
      const lines = block.split('\n');
      if (lines.length < 3) return null;

      const index = Number(lines[0].trim());
      const timeMatch = lines[1].match(
        /(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/
      );
      if (!timeMatch) return null;

      const startSec = timeToSeconds(timeMatch[1]);
      const endSec = timeToSeconds(timeMatch[2]);
      const text = lines.slice(2).join(' ').trim();

      const rawWords = text.split(/\s+/).filter(Boolean);
      const weights = rawWords.map((w) => Math.max(w.length, 2));
      const totalWeight = weights.reduce((acc, val) => acc + val, 0);
      const blockDuration = Math.max(endSec - startSec, 0.1);

      let cursor = startSec;
      const words: WordTiming[] = rawWords.map((word, idx) => {
        const wordDuration = (weights[idx] / totalWeight) * blockDuration;
        const wordStart = cursor;
        const wordEnd = idx === rawWords.length - 1 ? endSec : cursor + wordDuration;
        cursor = wordEnd;
        return { word, startSec: wordStart, endSec: wordEnd };
      });

      return { index, startSec, endSec, text, words };
    })
    .filter((item): item is SubtitleBlock => item !== null);
};
