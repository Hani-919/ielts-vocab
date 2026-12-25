import { useState, useEffect } from 'react';
import { businessVocabularyToolkit } from "./shared/data/vocabulary";
import GapFill from "./GapFill";
import Flashcards from "./Flashcards";
import type { IELTSFeedback, Draft2ReviewResult } from "./mockReview";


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

const [isLoadingReview2, setIsLoadingReview2] = useState(false);
const [review2Error, setReview2Error] = useState<string | null>(null);
const [review2Result, setReview2Result] =
useState<Draft2ReviewResult | null>(null);


  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [essayId, setEssayId] = useState<number | null>(null);
  const [isSavingDraft2, setIsSavingDraft2] = useState(false);
  const [draft2SaveMessage, setDraft2SaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [feedback, setFeedback] = useState<IELTSFeedback | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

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
      setEssayId(Number(savedEssay.id));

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

      // Fetch diagnostic review for the saved essay
      setIsLoadingFeedback(true);
      setFeedbackError(null);

      try {
        const reviewRes = await fetch(`/api/essays/${savedEssay.id}/review`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });

        const reviewData = await reviewRes.json();

        if (!reviewRes.ok) {
          throw new Error(reviewData?.error || "Failed to fetch review feedback.");
        }

        // reviewData.data contains the IELTSFeedback object returned by the backend
        setFeedback(reviewData.feedback);

      } catch (reviewErr: unknown) {
        console.error("Error fetching review feedback:", reviewErr);
        setFeedbackError(
          reviewErr instanceof Error
            ? reviewErr.message
            : "Could not load diagnostic feedback."
        );
      } finally {
        setIsLoadingFeedback(false);
      }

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
  async function handleSaveDraft2() {
    if (!essayId) {
      setDraft2SaveMessage({
        type: "error",
        text: "No saved essay found to update. Please complete Draft 1 first.",
      });
      
      return;
    }

    if (!_draft2Text.trim()) {
      setDraft2SaveMessage({
        type: "error",
        text: "Draft 2 cannot be empty.",
      });
      return;
    }

    setIsSavingDraft2(true);
    setDraft2SaveMessage(null);

    try {
      const response = await fetch(`/api/essays/${essayId}/draft2`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ draft2Content: _draft2Text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || `Request failed with status ${response.status}`
        );
      }

      setDraft2SaveMessage({
        type: "success",
        text: "Draft 2 saved successfully!",
      });
    } catch (err: unknown) {
      const errorText =
        err instanceof Error
          ? err.message
          : "Failed to save Draft 2. Please try again.";
      setDraft2SaveMessage({
        type: "error",
        text: errorText,
      });
    } finally {
      setIsSavingDraft2(false);
    }
  }

    async function handleReviewDraft2() {
    if (!essayId) {
      setReview2Error("No saved essay found. Complete Draft 1 first.");
      return;
    }

    setIsLoadingReview2(true);
    setReview2Error(null);
    setReview2Result(null);

    try {
      const response = await fetch(`/api/essays/${essayId}/review2`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to load Draft 2 review.");
      }

      setReview2Result(data);
    } catch (err: unknown) {
      setReview2Error(
        err instanceof Error ? err.message : "Could not load Draft 2 review."
      );
    } finally {
      setIsLoadingReview2(false);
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
                        className={`font-mono text-lg font-bold tracking-wider ${timeLeft === 0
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
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold text-white transition-colors ${isRunning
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
                    //value={essay}
                    //onChange={(e) => setEssay(e.target.value)}
                    value={writingStep === "draft2" ? _draft2Text : essay}
                    onChange={(e) => {
                      if (writingStep === "draft2") {
                        setDraft2Text(e.target.value);
                      } else {
                        setEssay(e.target.value);
                      }
                    }}

                    rows={14}
                    readOnly={writingStep === "review"}
                    className={`w-full rounded-lg border p-3 text-slate-800 focus:outline-none ${writingStep === "review"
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
                            className={`text-sm font-medium ${saveMessage.type === "success" ? "text-green-600" : "text-red-600"
                              }`}
                          >
                            {saveMessage.text}
                          </p>

                        )}
                      </>
                    )}
{writingStep === "draft2" && (
  <div className="w-full space-y-4">
    <div className="flex flex-wrap gap-3">
      <button
        onClick={handleSaveDraft2}
        disabled={isSavingDraft2 || !_draft2Text.trim()}
        className="rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isSavingDraft2 ? "Saving Draft 2..." : "Save Draft 2"}
      </button>

      <button
        onClick={handleReviewDraft2}
        disabled={
          isSavingDraft2 ||
          isLoadingReview2 ||
          !_draft2Text.trim() ||
          !essayId
        }
        className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isLoadingReview2 ? "Reviewing Draft 2..." : "Review Draft 2"}
      </button>
    </div>

    {draft2SaveMessage && (
      <p
        className={`text-sm font-medium ${
          draft2SaveMessage.type === "success"
            ? "text-green-600"
            : "text-red-600"
        }`}
      >
        {draft2SaveMessage.text}
      </p>
    )}

    {isLoadingReview2 && (
      <p className="text-sm text-slate-600">
        Generating your Draft 2 review and comparison...
      </p>
    )}

    {review2Error && (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {review2Error}
      </div>
    )}

    {review2Result && (
      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">
          Draft 2 Review
        </h3>

        <div className="rounded-lg bg-indigo-50 p-4">
          <h4 className="mb-2 font-semibold text-indigo-900">Feedback</h4>
          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700">
            {JSON.stringify(review2Result.feedback, null, 2)}
          </pre>
        </div>

        <div className="rounded-lg bg-emerald-50 p-4">
          <h4 className="mb-2 font-semibold text-emerald-900">
            Draft 1 → Draft 2 Comparison
          </h4>
          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700">
            {JSON.stringify(review2Result.comparison, null, 2)}
          </pre>
        </div>
      </section>
    )}
  </div>
)}


                    {writingStep === "review" && (
                      <div className="w-full space-y-6">
                        {/* Header Banner */}
                        <div className="w-full rounded-lg border border-amber-200 bg-amber-50 p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-amber-900">
                                Step 2: Diagnostic Review
                              </h3>
                              <p className="text-sm text-amber-700">
                                Draft 1 is saved and locked. Review your diagnostic evaluation before starting your revision.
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

                        {/* Loading State */}
                        {isLoadingFeedback && (
                          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
                            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent mb-3" />
                            <p className="text-slate-700 font-medium">Generating diagnostic review...</p>
                            <p className="text-sm text-slate-500">Analyzing Task Response, Coherence, Lexical Resource, and Grammar.</p>
                          </div>
                        )}

                        {/* Error State */}
                        {feedbackError && (
                          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                            <p className="font-semibold">Diagnostic Review Error</p>
                            <p className="text-sm">{feedbackError}</p>
                          </div>
                        )}

                        {/* Diagnostic Feedback Content */}
                        {feedback && (
                          <div className="space-y-6">
                            {/* Overall Band Card */}
                            <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-indigo-700 to-indigo-900 p-6 text-white shadow-md">
                              <div>
                                <span className="text-xs uppercase tracking-wider font-semibold text-indigo-200">
                                  Diagnostic Score
                                </span>
                                <h4 className="text-2xl font-bold">Estimated Overall Band</h4>
                              </div>
                              <div className="rounded-2xl bg-white/10 px-5 py-2 text-3xl font-extrabold backdrop-blur-sm">
                                {feedback.overallBand.toFixed(1)}
                              </div>
                            </div>

                            {/* 4 Criteria Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Task Response */}
                              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                                <div className="flex justify-between items-center border-b pb-2">
                                  <h5 className="font-bold text-slate-800">Task Response (TR)</h5>
                                  <span className="rounded bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700">
                                    Band {feedback.taskResponse.band.toFixed(1)}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600">{feedback.taskResponse.feedback}</p>

                                {feedback.taskResponse.keyStrengths?.length > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-emerald-700 uppercase">Key Strengths:</p>
                                    <ul className="list-disc list-inside text-xs text-slate-600 mt-1 space-y-1">
                                      {feedback.taskResponse.keyStrengths.map((str, idx) => (
                                        <li key={idx}>{str}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {feedback.taskResponse.areasForImprovement?.length > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-amber-700 uppercase">Areas for Improvement:</p>
                                    <ul className="list-disc list-inside text-xs text-slate-600 mt-1 space-y-1">
                                      {feedback.taskResponse.areasForImprovement.map((area, idx) => (
                                        <li key={idx}>{area}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>

                              {/* Coherence & Cohesion */}
                              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                                <div className="flex justify-between items-center border-b pb-2">
                                  <h5 className="font-bold text-slate-800">Coherence & Cohesion (CC)</h5>
                                  <span className="rounded bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700">
                                    Band {feedback.coherenceCohesion.band.toFixed(1)}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600">{feedback.coherenceCohesion.feedback}</p>

                                {feedback.coherenceCohesion.keyStrengths?.length > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-emerald-700 uppercase">Key Strengths:</p>
                                    <ul className="list-disc list-inside text-xs text-slate-600 mt-1 space-y-1">
                                      {feedback.coherenceCohesion.keyStrengths.map((str, idx) => (
                                        <li key={idx}>{str}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {feedback.coherenceCohesion.areasForImprovement?.length > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-amber-700 uppercase">Areas for Improvement:</p>
                                    <ul className="list-disc list-inside text-xs text-slate-600 mt-1 space-y-1">
                                      {feedback.coherenceCohesion.areasForImprovement.map((area, idx) => (
                                        <li key={idx}>{area}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>

                              {/* Lexical Resource */}
                              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                                <div className="flex justify-between items-center border-b pb-2">
                                  <h5 className="font-bold text-slate-800">Lexical Resource (LR)</h5>
                                  <span className="rounded bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700">
                                    Band {feedback.lexicalResource.band.toFixed(1)}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600">{feedback.lexicalResource.feedback}</p>

                                {feedback.lexicalResource.advancedVocabularyUsed?.length > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-indigo-700 uppercase">Advanced Vocabulary Used:</p>
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                      {feedback.lexicalResource.advancedVocabularyUsed.map((v, idx) => (
                                        <span key={idx} className="rounded bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-xs text-indigo-800 font-medium">
                                          {v}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Grammatical Range & Accuracy */}
                              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                                <div className="flex justify-between items-center border-b pb-2">
                                  <h5 className="font-bold text-slate-800">Grammar & Accuracy (GRA)</h5>
                                  <span className="rounded bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700">
                                    Band {feedback.grammaticalRangeAccuracy.band.toFixed(1)}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600">{feedback.grammaticalRangeAccuracy.feedback}</p>
                              </div>
                            </div>

                            {/* Lexical Upgrades */}
                            {feedback.lexicalResource.suggestedUpgrades?.length > 0 && (
                              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-5 shadow-sm">
                                <h5 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                                  <span>✨</span> Vocabulary Upgrades
                                </h5>
                                <div className="space-y-3">
                                  {feedback.lexicalResource.suggestedUpgrades.map((item, idx) => (
                                    <div key={idx} className="rounded-md border border-blue-100 bg-white p-3 text-sm">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="line-through text-slate-400">{item.original}</span>
                                        <span className="text-slate-400">&rarr;</span>
                                        <span className="font-bold text-indigo-700">{item.suggestion}</span>
                                      </div>
                                      <p className="text-xs text-slate-500">{item.reason}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Grammar Corrections */}
                            {feedback.grammaticalRangeAccuracy.grammarCorrections?.length > 0 && (
                              <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-5 shadow-sm">
                                <h5 className="font-bold text-rose-900 mb-3 flex items-center gap-2">
                                  <span>✏️</span> Grammar & Sentence Corrections
                                </h5>
                                <div className="space-y-3">
                                  {feedback.grammaticalRangeAccuracy.grammarCorrections.map((corr, idx) => (
                                    <div key={idx} className="rounded-md border border-rose-100 bg-white p-3 text-sm space-y-1">
                                      <p className="text-xs text-rose-600">
                                        <span className="font-bold">Original:</span> "{corr.sentence}"
                                      </p>
                                      <p className="text-xs text-emerald-700">
                                        <span className="font-bold">Correction:</span> "{corr.correction}"
                                      </p>
                                      <p className="text-xs text-slate-500 italic">{corr.explanation}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Actionable Steps for Draft 2 */}
                            {feedback.actionableStepsForDraft2?.length > 0 && (
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm">
                                <h5 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
                                  <span>🚀</span> Actionable Steps for Draft 2 Revision
                                </h5>
                                <ul className="space-y-2 mt-3">
                                  {feedback.actionableStepsForDraft2.map((step, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                                      <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-xs font-bold mt-0.5">
                                        {idx + 1}
                                      </span>
                                      <span>{step.replace(/^\d+\.\s*/, '')}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}                  </div>
                </section>

              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
