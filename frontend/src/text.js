// "What does `map` return?"  ->  pieces, so the code part can look like code
export function splitCode(text) {
  const pieces = text.split("`");
  if (pieces.length % 2 === 0) return [{ text, code: false }]; // a ` with no partner
  return pieces
    .map((piece, i) => ({ text: piece, code: i % 2 === 1 }))
    .filter((piece) => piece.text !== "");
}

export function withoutBackticks(text) {
  return splitCode(text).map((piece) => piece.text).join("");
}

// Keeps Jack's speech bubble small when the question is long
export function shorten(text) {
  return text.length > 60 ? `${text.slice(0, 57).trimEnd()}...` : text;
}

const SMALL_WORDS = ["the", "and", "are", "that", "they", "with", "you", "for", "was", "this"];
const clean = (word) => word.toLowerCase().replace(/[^\p{L}\p{N}=]/gu, "");

// Marks the words of the saved answer that you typed too.
// It does not decide if you were right. You do.
export function markSharedWords(saved, typed) {
  const used = typed.split(/\s+/).map(clean).filter((w) => w.length > 2 && !SMALL_WORDS.includes(w));
  return withoutBackticks(saved)
    .split(/(\s+)/)
    .map((word) => ({ text: word, shared: used.includes(clean(word)) }));
}
