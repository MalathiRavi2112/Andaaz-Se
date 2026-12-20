export function splitTranscriptPoints(transcript) {
  if (!transcript || !transcript.trim()) return [];

  const normalized = transcript.trim();
  const lineSplit = normalized
    .split(/\r?\n+/)
    .map((line) => line.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean);

  if (lineSplit.length > 1) {
    return lineSplit;
  }

  // Split single-paragraph transcript cleanly at sentence boundaries
  const sentences = normalized
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const points = [];
  for (const sentence of sentences) {
    // Merge very short trailing fragments (e.g. "2 3 4") into the next or previous point
    if (points.length > 0 && sentence.split(/\s+/).length <= 3 && !/[.!?]$/.test(sentence)) {
      points[points.length - 1] = `${points[points.length - 1]} ${sentence}`;
    } else if (points.length > 0 && points[points.length - 1].split(/\s+/).length <= 3) {
      points[points.length - 1] = `${points[points.length - 1]} ${sentence}`;
    } else {
      points.push(sentence);
    }
  }

  return points;
}
