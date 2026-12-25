export interface IELTSFeedback {
  overallBand: number;
  taskResponse: {
    band: number;
    feedback: string;
    keyStrengths: string[];
    areasForImprovement: string[];
  };
  coherenceCohesion: {
    band: number;
    feedback: string;
    keyStrengths: string[];
    areasForImprovement: string[];
  };
  lexicalResource: {
    band: number;
    feedback: string;
    advancedVocabularyUsed: string[];
    suggestedUpgrades: Array<{
      original: string;
      suggestion: string;
      reason: string;
    }>;
  };
  grammaticalRangeAccuracy: {
    band: number;
    feedback: string;
    grammarCorrections: Array<{
      sentence: string;
      correction: string;
      explanation: string;
    }>;
  };
  actionableStepsForDraft2: string[];
}

export function generateMockFeedback(_essayContent: string): IELTSFeedback {
  return {
    overallBand: 6.5,
    taskResponse: {
      band: 6.5,
      feedback:
        "The essay addresses all parts of the task, though some points are more developed than others. The central position is clear throughout, but the second argument would benefit from deeper supporting evidence.",
      keyStrengths: [
        "Clear stance maintained from introduction to conclusion.",
        "Directly addresses the main topic prompt.",
      ],
      areasForImprovement: [
        "Expand paragraph 2 with a specific real-world example.",
        "Ensure counterarguments are sufficiently addressed before refuting.",
      ],
    },
    coherenceCohesion: {
      band: 6.5,
      feedback:
        "Information and ideas are presented in a logical sequence with an overall clear progression. Paragraph transitions are effective, though some mechanical cohesive devices are overused.",
      keyStrengths: [
        "Well-defined four-paragraph structure.",
        "Clear topic sentences for body paragraphs.",
      ],
      areasForImprovement: [
        "Vary linking phrases instead of repeating 'Furthermore' and 'Moreover'.",
        "Use more referential pronouns and substitution to connect sentences smoothly.",
      ],
    },
    lexicalResource: {
      band: 7.0,
      feedback:
        "A sufficient range of vocabulary is used to allow some flexibility and precision. Collocations are generally accurate with only minor inaccuracies.",
      advancedVocabularyUsed: [
        "corporate social responsibility",
        "sustainable development",
        "long-term viability",
        "socio-economic impact",
      ],
      suggestedUpgrades: [
        {
          original: "make more money",
          suggestion: "maximize profit margins / foster economic growth",
          reason: "Enhances academic formality and lexical precision for IELTS Task 2.",
        },
        {
          original: "good thing",
          suggestion: "beneficial practice / strategic asset",
          reason: "Replaces vague informal descriptor with targeted academic phrasing.",
        },
      ],
    },
    grammaticalRangeAccuracy: {
      band: 6.5,
      feedback:
        "A mix of simple and complex sentence forms is used with reasonable accuracy. Some punctuation errors and minor clause attachment issues occur, but communication is not impeded.",
      grammarCorrections: [
        {
          sentence: "Companies should focus on profit, because it help the economy.",
          correction: "Companies should focus on profit, because it helps the economy.",
          explanation: "Subject-verb agreement error: singular subject 'it' requires 'helps'.",
        },
        {
          sentence: "Despite they have money they don't help society.",
          correction: "Although they generate substantial revenue, they seldom invest in societal welfare.",
          explanation: "'Despite' must be followed by a noun phrase or gerund; 'Although' introduces a subordinate clause.",
        },
      ],
    },
    actionableStepsForDraft2: [
      "1. Rewrite the body paragraph 2 topic sentence to link directly to community welfare.",
      "2. Replace colloquial verbs ('make money', 'get') with the suggested C1/C2 collocations.",
      "3. Correct the subject-verb agreement and prepositional clause errors flagged in the GRA section.",
      "4. Strengthen your final thought in the conclusion by projecting a future implication.",
    ],
  };
}
export interface DraftComparison {
  draft1WordCount: number;
  draft2WordCount: number;
  bandDelta: number;
  improvementsObserved: string[];
  remainingSuggestions: string[];
}

export interface Draft2ReviewResult {
  feedback: IELTSFeedback;
  comparison: DraftComparison;
}

export function generateDraft2Feedback(
  draft1Content: string,
  draft2Content: string
): Draft2ReviewResult {
  const d1Words = draft1Content.trim().split(/\s+/).filter(Boolean).length;
  const d2Words = draft2Content.trim().split(/\s+/).filter(Boolean).length;

  const feedback: IELTSFeedback = {
    overallBand: 7.5,
    taskResponse: {
      band: 7.5,
      feedback:
        "The revision provides a much more thoroughly developed position. Supporting examples are specific, nuanced, and directly substantiate the central claims.",
      keyStrengths: [
        "Well-elaborated second body paragraph with concrete real-world evidence.",
        "Nuanced perspective acknowledging economic counterpoints effectively.",
      ],
      areasForImprovement: [
        "Ensure every minor premise is tightly wound back to the thesis in the final sentence.",
      ],
    },
    coherenceCohesion: {
      band: 7.5,
      feedback:
        "Flow and progression are remarkably smooth. Cohesive devices are employed naturally with minimal mechanical transitions.",
      keyStrengths: [
        "Subtle referential linking and varied discourse markers.",
        "Clear thematic unity within each paragraph.",
      ],
      areasForImprovement: [
        "Maintain consistent paragraph lengths to balance argument weight.",
      ],
    },
    lexicalResource: {
      band: 7.5,
      feedback:
        "Impressive lexical control. Academic and subject-specific vocabulary is used naturally and accurately in context.",
      advancedVocabularyUsed: [
        "maximize profit margins",
        "beneficial practice",
        "corporate accountability",
        "sustainable socio-economic framework",
      ],
      suggestedUpgrades: [
        {
          original: "big impact",
          suggestion: "profound repercussions / transformative influence",
          reason: "Further elevates lexical sophistication.",
        },
      ],
    },
    grammaticalRangeAccuracy: {
      band: 7.5,
      feedback:
        "Frequent error-free sentences with a wide array of complex structures (conditional clauses, passive forms, and participial phrases).",
      grammarCorrections: [],
    },
    actionableStepsForDraft2: [
      "Excellent progress! Keep this essay as an exemplar for high-scoring Task 2 responses.",
    ],
  };

  const comparison: DraftComparison = {
    draft1WordCount: d1Words,
    draft2WordCount: d2Words,
    bandDelta: 1.0,
    improvementsObserved: [
      "Successfully replaced informal phrases with targeted C1/C2 academic collocations.",
      "Resolved subject-verb agreement and subordinate clause syntax errors.",
      "Deepened body paragraph 2 with persuasive contextual evidence.",
    ],
    remainingSuggestions: [
      "Polish the final sentence of your conclusion for maximum rhetorical punch.",
    ],
  };

  return { feedback, comparison };
}
