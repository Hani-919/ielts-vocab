import { useState } from "react";
import { businessVocabularyToolkit } from "./shared/data/vocabulary";
import GapFill from "./GapFill";
import Flashcards from "./Flashcards";

// Lowercase, trim, collapse spaces, and drop a leading "to "
function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ").replace(/^to /, "");
}

// Accepted answers for one term, e.g. "Cut back (on something)" -> "cut back", "on something"
function acceptedForms(term: string): string[] {
  const noParens = term.replace(/\(.*?\)/g, " ");
  const inParens = [...term.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]);
  const candidates = [term, noParens, ...noParens.split("/"), ...inParens];
  const forms = candidates.map(normalize).filter((f) => f.length > 0);
  return Array.from(new Set(forms));
}

const allItems = businessVocabularyToolkit.flatMap((section) => section.items);

export default function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<{
    found: string[];
    missed: string[];
  } | null>(null);
  const [showTables, setShowTables] = useState(false);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [showGap, setShowGap] = useState(false);
  const [essay, setEssay] = useState("");

  const wordCount = essay.trim() === "" ? 0 : essay.trim().split(/\s+/).length;

  function handleCheck() {
    const typed = new Set(
      text
        .split(/[\n,]+/)
        .map(normalize)
        .filter((w) => w.length > 0)
    );

    const found: string[] = [];
    const missed: string[] = [];

    for (const item of allItems) {
      const matched = acceptedForms(item.term).some((form) => typed.has(form));
      if (matched) {
        found.push(item.term);
      } else {
        missed.push(item.term);
      }
    }

    setResult({ found, missed });
    setShowTables(true);
  }

  // Row colour: before a check, plain. After a check, green if known, purple if missed.
  function rowClass(term: string): string {
    if (!result) return "border-t border-slate-100";
    if (result.found.includes(term)) {
      return "border-t border-green-200 bg-green-100 text-green-800";
    }
    return "border-t border-purple-200 bg-purple-100 text-purple-800";
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <header className="-mx-8 -mt-8 mb-8 bg-gray-200 px-8 py-4">
        <h1 className="text-2xl font-bold text-slate-800">
          IELTS Business Vocabulary
        </h1>
      </header>

      {/* 1. Brainstorm */}
      {!showTables && (
        <section className="mb-10 max-w-3xl rounded-xl bg-white p-6 shadow">
          <h2 className="mb-2 text-lg font-semibold text-slate-700">
            Brainstorm: type as many business words as you can
          </h2>
          <p className="mb-3 text-sm text-slate-500">
            One word or phrase per line (or separate them with commas).
          </p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            className="w-full rounded-lg border border-slate-300 p-3 text-slate-800 focus:border-indigo-500 focus:outline-none"
            placeholder={"revenue\nprofit\nmarket share"}
          />
          <div className="mt-3 flex gap-3">
            <button
              onClick={handleCheck}
              className="rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700"
            >
              Check my words
            </button>
            <button
              onClick={() => setShowTables(true)}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Skip, show the vocabulary
            </button>
          </div>
        </section>
      )}

      {/* 2. Feedback and tables */}
      {showTables && (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-4">
            {result && (
              <div className="rounded-xl bg-white p-4 shadow">
                <p className="font-semibold text-slate-800">
                  You knew {result.found.length} of {allItems.length} terms.
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  <span className="font-semibold text-slate-700">Missed: </span>
                  {result.missed.join(", ") || "None. Excellent!"}
                </p>
              </div>
            )}
            <button
              onClick={() => {
                setShowTables(false);
                setResult(null);
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back to brainstorm
            </button>
          </div>

          <p className="mb-4 text-sm text-slate-500">
            Click a section title to open or close it.
          </p>

          {businessVocabularyToolkit.map((section, index) => (
            <details
              key={section.id}
              open={index === 0}
              className="group mb-4 max-w-4xl overflow-hidden rounded-xl bg-white shadow"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between bg-white px-4 py-3 font-semibold text-slate-800 hover:bg-slate-50">
                <span>{section.sectionTitle}</span>
                <span className="text-xs font-normal text-slate-500">
                  {section.items.length} terms
                </span>
              </summary>
              <table className="w-full border-t border-slate-100 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Term</th>
                    <th className="px-3 py-2">Definition</th>
                    <th className="px-3 py-2">Example</th>
                  </tr>
                </thead>
                <tbody>
                  {section.items.map((item) => (
                    <tr key={item.id} className={rowClass(item.term)}>
                      <td className="px-3 py-2 font-medium">{item.term}</td>
                      <td className="px-3 py-2">{item.definition}</td>
                      <td className="px-3 py-2 italic">{item.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          ))}

          {/* 3. Flashcards */}
          <div className="mt-8">
            <button
              onClick={() => setShowFlashcards(!showFlashcards)}
              className="mb-4 rounded-lg bg-sky-600 px-5 py-2 font-medium text-white hover:bg-sky-700"
            >
              {showFlashcards ? "Hide flashcards" : "Open flashcards"}
            </button>
            {showFlashcards && (
              <Flashcards onBack={() => setShowFlashcards(false)} />
            )}
          </div>

          {/* 4. Gap-fill and 5. Writing */}
          <div className="mt-8">
            <button
              onClick={() => setShowGap(!showGap)}
              className="mb-4 rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700"
            >
              {showGap ? "Hide gap-fill" : "Practice gap-fill"}
            </button>

            {showGap && (
              <>
                <GapFill items={allItems} />

                <section className="mt-8 max-w-3xl rounded-xl bg-white p-6 shadow">
                  <h2 className="mb-2 text-lg font-semibold text-slate-700">
                    Writing practice
                  </h2>
                  <p className="mb-3 text-sm text-slate-600">
                    Write a response to the prompt below. Use the vocabulary you practised.
                  </p>
                  <p className="mb-4 rounded-lg bg-slate-50 p-3 italic text-slate-800">
                    Some people believe that businesses should focus only on making a profit.
                    Others think they also have a duty to society. Discuss both views and give
                    your own opinion.
                  </p>
                  <textarea
                    value={essay}
                    onChange={(e) => setEssay(e.target.value)}
                    rows={14}
                    className="w-full rounded-lg border border-slate-300 p-3 text-slate-800 focus:border-indigo-500 focus:outline-none"
                    placeholder="Start writing..."
                  />
                  <p className="mt-2 text-sm text-slate-600">{wordCount} words</p>
                </section>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
