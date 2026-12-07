// Scores a spoken or typed interview answer. Runs entirely in the browser.
export function analyzeAnswer(text) {
  const t = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const fillers = (t.match(/\b(um+|uh+|like|basically|actually|you know|kind of|sort of)\b/g) || []).length;
  const example = /(for example|for instance|in my project|i built|i created|i developed|i worked|i led|i implemented|when i )/.test(t);
  const numbers = /\d/.test(t);
  const result = /(result|outcome|as a result|improved|reduced|increased|achieved|learned)/.test(t);
  const tips = [];
  let score = 0;

  if (words >= 40 && words <= 160) score += 30;
  else if (words >= 20) { score += 15; tips.push(words < 40 ? "Add more detail: aim for 40 to 150 words." : "Shorten it a little: aim for 40 to 150 words."); }
  else tips.push("Your answer was very short. Aim for 40 to 150 words.");

  if (example) score += 25; else tips.push("Give a concrete example from a real project or job.");
  if (numbers) score += 20; else tips.push("Add a number, such as a percentage, a count or a time saved.");
  if (fillers <= 2) score += 15; else tips.push(`You used ${fillers} filler words (like, um, basically). Pause instead.`);
  if (result) score += 10; else tips.push("End with the result or what you learned.");

  return { score, words, fillers, tips };
}