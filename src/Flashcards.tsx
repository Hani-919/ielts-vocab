import { useState } from "react";
import { businessVocabularyToolkit } from "./shared/data/vocabulary";
import type { VocabularyItem } from "./shared/data/vocabulary";

// Maps each term to its picture file in public/flashcard-business.
// Only terms listed here become flashcards.
const pictures: Record<string, string> = {
  "Diversification": "Diversification.jpg",
  "Monetization": "Monetization.jpg",
  "Competitive advantage": "Competitive advantage.png",
  "Economic downturn": "Economic downturn.png",
  "Corporate governance": "Corporate governance.png",
  "Scalability": "Scalability.png",
  "Market saturation": "Market saturation.png",
  "Operational efficiency": "Operational efficiency.png",
  "Value proposition": "Value proposition.png",
  "To conduct business": "conduct business.png",
  "To generate revenue/income": "generate revenueincome.png",
  "To cut costs/expenses": "cut costs-expenses.png",
  "To expand into new markets": "expand into new markets.png",
  "To face competition": "face competition.png",
  "To launch a product": "launch a product.png",
};

// Build a flat list of only the cards that have a picture.
const allCards: VocabularyItem[] = [];
for (const section of businessVocabularyToolkit) {
  for (const item of section.items) {
    if (pictures[item.term]) {
      allCards.push(item);
    }
  }
}

type Props = {
  onBack?: () => void;
};

export default function Flashcards({ onBack }: Props) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = allCards[index];
  const picture = pictures[card.term];
  const total = allCards.length;

const goTo = (i: number) => {
  setIndex((i + total) % total);
  setFlipped(false);
};
  
  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        {onBack ? (
          <button onClick={onBack} className="text-sm text-gray-600 hover:text-gray-900">
            ← Back
           
          </button>
        ) : (
          <span />
        )}
        <p className="text-sm text-gray-500">
          {index + 1} / {total}
        </p>
      </div>

      <button
        onClick={() => setFlipped(!flipped)}
        className="w-full min-h-[18rem] rounded-2xl border border-gray-300 bg-white p-6 shadow-sm hover:shadow-md transition flex flex-col items-center justify-center gap-4 text-center"
      >
        {!flipped ? (
          // FRONT: picture only.
          <>
            <img
              src={`/flashcard-business/${encodeURI(picture)}`}
              alt="Guess the term"
              className="max-h-64 rounded-lg"
            />
            <p className="text-xs text-gray-400">Tap to reveal</p>
          </>
        ) : (
          // BACK: the answer.
          <>
            <p className="text-2xl font-semibold text-sky-700">{card.term}</p>
            <p className="text-lg text-gray-800">{card.definition}</p>
            <p className="text-sm italic text-gray-600">"{card.example}"</p>
            <p className="text-xs text-gray-400">Tap to see the picture again</p>
          </>
        )}
      </button>

      <div className="flex justify-between mt-4">
        <button
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 disabled:opacity-40"
        >
          Previous
        </button>
        <button
          onClick={() => goTo(index + 1)}
          disabled={index === total - 1}
          className="px-4 py-2 rounded-lg bg-sky-600 text-white disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}