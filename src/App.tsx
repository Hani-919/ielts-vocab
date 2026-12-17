import { useState, useEffect } from 'react';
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

export type WritingStep = "draft1" | "review" | "draft2";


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
  const [_draft2Text, setDraft2Text] = useState("");
  const [writingStep, setWritingStep] = useState<WritingStep>("draft1");

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

    // --- 40-Minute IELTS Timer ---
  const INITIAL_TIME = 40 * 60; // 2400 seconds (40:00)
  const [timeLeft, setTimeLeft] = useState<number>(INITIAL_TIME);
  const [isRunning, setIsRunning] = useState<boolean>(false);
 const [_lastAutoSaved, setLastAutoSaved] = useState<boolean>(false);
  const [draftLoaded, setDraftLoaded] = useState(false);


  useEffect(() => {
  let interval: ReturnType<typeof setInterval> | null = null;

  if (isRunning && timeLeft > 0) {
    interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
  } else if (timeLeft === 0) {
    setIsRunning(false);
  }

  return () => {
    if (interval !== null) {
      clearInterval(interval);
    }
  };
}, [isRunning, timeLeft]);

// Restore a previously saved draft once when the component mounts.
useEffect(() => {
  try {
    const saved = localStorage.getItem("ielts_essay_draft");

    if (saved) {
      const parsed: unknown = JSON.parse(saved);

      if (parsed && typeof parsed === "object") {
        const draft = parsed as {
          essay?: unknown;
          timeLeft?: unknown;
        };

        if (typeof draft.essay === "string") {
          setEssay(draft.essay);
        }

        if (
          typeof draft.timeLeft === "number" &&
          Number.isFinite(draft.timeLeft) &&
          draft.timeLeft >= 0 &&
          draft.timeLeft <= INITIAL_TIME
        ) {
          setTimeLeft(draft.timeLeft);
        }
      }
    }
  } catch (error) {
    console.warn("Could not restore the local essay draft:", error);
  } finally {
    setDraftLoaded(true);
  }
}, []);

// Save changes locally after the user has stopped typing/changing the timer for 1 second.
useEffect(() => {
  // Don't let the initial empty state overwrite a draft before restoration finishes.
  if (!draftLoaded) return;

  const timeout = window.setTimeout(() => {
    try {
      localStorage.setItem(
        "ielts_essay_draft",
        JSON.stringify({
          essay,
          timeLeft,
          updatedAt: Date.now(),
        })
      );
      setLastAutoSaved(true);
    } catch (error) {
      console.warn("Could not save the local essay draft:", error);
    }
  }, 1000);

  return () => window.clearTimeout(timeout);
}, [draftLoaded, essay, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setTimeLeft(INITIAL_TIME);
  };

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

     async function handleSaveEssay() {
    if (!essay.trim()) return;

    setIsSaving(true);
    setSaveMessage(null);

    const topicText =
      "Some people believe that businesses should focus only on making a profit. Others think they also have a duty to society. Discuss both views and give your own opinion.";

    try {
      const response = await fetch("/api/essays", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: topicText,
          content: essay,
        }),
      });

      // 1. Read raw text stream first (never throws on empty/non-JSON)
     const responseText = await response.text();
let data: any = null;

if (responseText.trim()) {
  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(
      `Server returned non-JSON response (HTTP ${response.status})`
    );
  }
} else if (response.ok) {
  throw new Error("Server returned an empty response.");
}


      // 3. Check HTTP status code
      console.log("Save response:", response.status, data);

      if (!response.ok) {
        console.error("Save essay failed:", {
          status: response.status,
          response: data,
        });

        throw new Error(
          data?.error ||
            data?.message ||
            `Request failed with status ${response.status}`
        );
      }

      // 4. Validate that the expected payload structure exists
      const savedEssay = data?.data;

      if (!savedEssay || !savedEssay.id) {
        throw new Error("Server response is missing essay details.");
      }

      // Use wordCount if backend returned it, otherwise calculate from content
      const words =
        savedEssay.wordCount ??
        (savedEssay.content ? savedEssay.content.trim().split(/\s+/).filter(Boolean).length : 0);

      setSaveMessage({
        type: "success",
        text: `Essay saved successfully! (ID: ${savedEssay.id}, Word Count: ${words})`,
      });
            // Transition from Draft 1 to Review step
      setIsRunning(false);
      setDraft2Text(essay);
      setWritingStep("review");

    } catch (err: unknown) {
      console.error("Error saving essay:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save essay. Please try again.";
      setSaveMessage({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setIsSaving(false);
    }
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

                                    {/* IELTS 40-Minute Timer Bar */}
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-500">
                        ⏱️ Time Remaining:
                      </span>
                      <span
                        className={`font-mono text-lg font-bold tracking-wider ${
                          timeLeft === 0
  ? "animate-pulse text-rose-600"
  : timeLeft <= 60
  ? "animate-pulse text-rose-600"
  : timeLeft <= 300
  ? "text-amber-600"
  : "text-slate-800"

                        }`}
                      >
                        {formatTime(timeLeft)}
                      </span>
                      {timeLeft === 0 && (
                        <span className="rounded bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-600">
                          Time's Up!
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsRunning(!isRunning)}
                        disabled={timeLeft === 0}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold text-white transition-colors ${
                          isRunning
                            ? 'bg-amber-500 hover:bg-amber-600'
                            : 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300'
                        }`}
                      >
                        {isRunning ? 'Pause' : timeLeft < INITIAL_TIME ? 'Resume' : 'Start Timer'}
                      </button>
                      <button
                        type="button"
                        onClick={handleResetTimer}
                        className="rounded px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <textarea
  value={essay}
  onChange={(e) => setEssay(e.target.value)}
  rows={14}
  readOnly={writingStep !== "draft1"}
  className={`w-full rounded-lg border p-3 text-slate-800 focus:outline-none ${
    writingStep !== "draft1"
      ? "bg-slate-100 border-slate-200 cursor-not-allowed text-slate-600"
      : "bg-white border-slate-300 focus:border-indigo-500"
  }`}
  placeholder="Start writing..."
/>

                  <div className="mt-2 flex items-center justify-between">
  <div className="text-sm">
    {wordCount === 0 ? (
      <span className="text-slate-500 font-medium">0 / 250 words</span>
    ) : wordCount < 250 ? (
      <span className="font-medium text-amber-600">
        ⚠️ {wordCount} / 250 words ({250 - wordCount} more needed)
      </span>
    ) : (
      <span className="font-medium text-emerald-600">
        ✅ {wordCount} words (Minimum target met! 🎉)
      </span>
    )}
  </div>
</div>

                                 <div className="mt-4 flex items-center gap-4">
                    {writingStep === "draft1" && (
                      <>
                        <button
                          onClick={handleSaveEssay}
                          disabled={isSaving || essay.trim() === ""}
                          className="rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                          {isSaving ? "Saving to Database..." : "Save Essay"}
                        </button>

                        {saveMessage && (
                          <p
                            className={`text-sm font-medium ${
                              saveMessage.type === "success" ? "text-green-600" : "text-red-600"
                            }`}
                          >
                            {saveMessage.text}
                          </p>
                          
                        )}
                      </>
                    )}

                                     {writingStep === "review" && (
                      <div className="w-full rounded-lg border border-amber-200 bg-amber-50 p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-amber-900">
                              Step 2: Diagnostic Review
                            </h3>
                            <p className="text-sm text-amber-700">
                              Draft 1 is saved and locked. Review your writing before starting your revision.
                            </p>
                          </div>
                          <button
                            onClick={() => setWritingStep("draft2")}
                            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 transition"
                          >
                            Proceed to Revision (Draft 2) &rarr;
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </section>

              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
