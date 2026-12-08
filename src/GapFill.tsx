import { useState } from "react";
import type { VocabularyItem } from "./shared/data/vocabulary";

// Lowercase, trim, collapse spaces, and drop a leading "to "
function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ").replace(/^to /, "");
}

// Same text, but keeping the capitals (used for the capital-letter tip)
function tidy(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

type Form = { key: string; shown: string };

// Accepted answers for one term, e.g. "Gross Domestic Product (GDP)"
// -> "Gross Domestic Product (GDP)", "Gross Domestic Product", "GDP"
// key = lowercase version for comparing, shown = version with proper capitals
function acceptedForms(term: string): Form[] {
  const noParens = term.replace(/\(.*?\)/g, " ");
  const inParens = [...term.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]);
  const candidates = [term, noParens, ...noParens.split("/"), ...inParens];
  const forms: Form[] = [];
  for (const c of candidates) {
    const key = normalize(c);
    if (key.length > 0 && !forms.some((f) => f.key === key)) {
      forms.push({ key, shown: tidy(c) });
    }
  }
  return forms;
}

// Number of single-letter edits needed to turn a into b
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      prev = temp;
    }
  }
  return row[b.length];
}

type Question = {
  key: string;
  item: VocabularyItem;
  before: string;
  after: string;
  forms: Form[];
  definitionOnly: boolean;
};

// Blank the term inside its example. If it isn't there (e.g. "took off"),
// fall back to a definition question: read the definition, type the term.
function buildQuestions(items: VocabularyItem[]): Question[] {
  return items.map((item, index) => {
    const forms = acceptedForms(item.term).sort((a, b) => b.key.length - a.key.length);
    for (const form of forms) {
      const escaped = form.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const match = new RegExp(`\\b${escaped}\\b`, "i").exec(item.example);
      if (match) {
        return {
          key: String(index),
          item,
          before: item.example.slice(0, match.index),
          after: item.example.slice(match.index + match[0].length),
          forms,
          definitionOnly: false,
        };
      }
    }
    return { key: String(index), item, before: "", after: "", forms, definitionOnly: true };
  });
}

type Status = "correct" | "close" | "wrong";
type Result = { status: Status; tip: string | null };

// A capital-letter tip only makes sense when the form has capitals
// after its first letter (GDP, Gross Domestic Product), not for "Cut back".
function needsCapitals(shown: string): boolean {
  return /[A-Z]/.test(shown.slice(1));
}

function grade(answer: string, forms: Form[]): Result {
  const a = normalize(answer);
  const hit = forms.find((f) => f.key === a);
  if (hit) {
    const typed = tidy(answer);
    const tip =
      typed !== hit.shown && needsCapitals(hit.shown)
        ? `Tip: write it as ${hit.shown}`
        : null;
    return { status: "correct", tip };
  }
  const limit = (f: string) => Math.max(1, Math.floor(f.length / 4));
  if (a.length > 0 && forms.some((f) => distance(a, f.key) <= limit(f.key))) {
    return { status: "close", tip: null };
  }
  return { status: "wrong", tip: null };
}

const styles: Record<Status, string> = {
  correct: "bg-green-100 text-green-800 border-green-300",
  close: "bg-sky-100 text-sky-800 border-sky-300",
  wrong: "bg-purple-100 text-purple-800 border-purple-300",
};

export default function GapFill({ items }: { items: VocabularyItem[] }) {
  const [questions] = useState(() => buildQuestions(items));
  const [answers, setAnswers] = useState<Record<string, string>>({});
  // A question is "marked" once the learner presses Enter or leaves its box
  const [marked, setMarked] = useState<Record<string, boolean>>({});

  function markQuestion(key: string) {
    setMarked((prev) => ({ ...prev, [key]: true }));
  }

  const results = questions.map((q) => grade(answers[q.key] ?? "", q.forms));
  const shown = questions.map((q, i) => (marked[q.key] ? results[i] : null));
  const correctCount = shown.filter((r) => r?.status === "correct").length;
  const closeCount = shown.filter((r) => r?.status === "close").length;
  const markedCount = shown.filter((r) => r !== null).length;

  return (
    <section className="max-w-4xl">
      {questions.map((q, i) => {
        const key = q.key;
        const result = shown[i];
        const status = result ? result.status : null;
        return (
          <div
            key={key}
            className={`mb-3 rounded-xl border p-4 shadow-sm ${
              status ? styles[status] : "border-slate-200 bg-white"
            }`}
          >
            <p className="text-slate-800">
              {i + 1}. {q.definitionOnly ? q.item.definition : q.before}
              <input
                value={answers[key] ?? ""}
                onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") markQuestion(key);
                }}
                onBlur={() => {
                  if ((answers[key] ?? "").trim().length > 0) markQuestion(key);
                }}
                className="mx-1 w-40 border-b-2 border-slate-400 bg-transparent px-1 text-center focus:border-indigo-500 focus:outline-none"
              />
              {q.after}
            </p>
            {!q.definitionOnly && (
              <p className="mt-1 text-xs text-slate-500">Clue: {q.item.definition}</p>
            )}
            {status === "correct" && result?.tip && (
              <p className="mt-1 text-sm">Correct! {result.tip}</p>
            )}
            {status === "close" && (
              <p className="mt-1 text-sm">
                Almost! Check your spelling. Correct: <b>{q.item.term}</b>
              </p>
            )}
            {status === "wrong" && (
              <p className="mt-1 text-sm">
                Answer: <b>{q.item.term}</b>
              </p>
            )}
          </div>
        );
      })}

      <p className="mt-6 text-sm font-semibold text-slate-700">
        Answered {markedCount} of {questions.length}: {correctCount} correct, {closeCount} spelling slips.
      </p>
    </section>
  );
}
