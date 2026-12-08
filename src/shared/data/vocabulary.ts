// businessVocabularyToolkit.ts

// ---------------------------------------------------------------------------
// 1. TYPE DEFINITIONS
// ---------------------------------------------------------------------------
export interface VocabularyItem {
  id: number;
  term: string;
  definition: string;
  example: string;
}

export interface VocabularySection {
  id: string;
  sectionTitle: string;
  items: VocabularyItem[];
}

// ---------------------------------------------------------------------------
// 2. INDIVIDUAL SECTION ARRAYS
// ---------------------------------------------------------------------------

// I. Comprehensive Business Vocabulary Toolkit for IELTS
export const businessVocabularyList: VocabularyItem[] = [
  {
    id: 1,
    term: "Diversification",
    definition: "The strategy of expanding a company's range of products or entering new markets.",
    example: "Many companies pursue diversification to reduce financial risks."
  },
  {
    id: 2,
    term: "Monetization",
    definition: "The process of converting something (a product, service, or audience) into revenue.",
    example: "Social media platforms increasingly rely on data monetization."
  },
  {
    id: 3,
    term: "Sustainability strategy",
    definition: "A long-term business plan focused on environmental and social responsibility.",
    example: "Modern corporations invest in sustainability strategies to improve their public image."
  },
  {
    id: 4,
    term: "Competitive advantage",
    definition: "A unique feature or asset that allows a company to outperform its rivals.",
    example: "Innovation can provide a strong competitive advantage."
  },
  {
    id: 5,
    term: "Economic downturn",
    definition: "A period when economic activity declines, affecting businesses and employment.",
    example: "Many small enterprises closed during the economic downturn."
  },
  {
    id: 6,
    term: "Corporate governance",
    definition: "The system of rules and practices by which a company is managed and controlled.",
    example: "Strong corporate governance increases investor confidence."
  },
  {
    id: 7,
    term: "Scalability",
    definition: "The ability of a business to grow or expand without losing efficiency.",
    example: "Tech companies often focus on scalability to attract investors."
  },
  {
    id: 8,
    term: "Market saturation",
    definition: "A situation where most potential customers already have a product, reducing growth opportunities.",
    example: "Smartphone companies face market saturation in many developed countries."
  },
  {
    id: 9,
    term: "Operational efficiency",
    definition: "The ability to deliver products or services in the most cost-effective manner.",
    example: "Automation has enhanced operational efficiency across industries."
  },
  {
    id: 10,
    term: "Value proposition",
    definition: "The unique value a product or service promises to deliver to customers.",
    example: "A clear value proposition helps startups attract early users."
  }
];

// II. Business Collocations
export const businessCollocationsList: VocabularyItem[] = [
  {
    id: 1,
    term: "To conduct business",
    definition: "To engage in commercial transactions.",
    example: "It is easier to conduct business in English in global markets."
  },
  {
    id: 2,
    term: "To generate revenue/income",
    definition: "To produce money from sales or services.",
    example: "The new product line is expected to generate significant revenue."
  },
  {
    id: 3,
    term: "To cut costs/expenses",
    definition: "To reduce the amount of money a company spends.",
    example: "The company had to cut costs to survive the recession."
  },
  {
    id: 4,
    term: "To expand into new markets",
    definition: "To enter different geographical regions or customer segments.",
    example: "The firm plans to expand into new markets in Southeast Asia."
  },
  {
    id: 5,
    term: "To face competition",
    definition: "To deal with other businesses offering similar products or services.",
    example: "Local businesses are increasingly facing competition from online retailers."
  },
  {
    id: 6,
    term: "To launch a product",
    definition: "To introduce a new product to the market.",
    example: "The company will launch a new range of eco-friendly cleaning products next month."
  },
  {
    id: 7,
    term: "To build a brand",
    definition: "To develop and establish a company's identity and reputation.",
    example: "It takes years to build a strong and recognizable brand."
  },
  {
    id: 8,
    term: "To achieve profitability",
    definition: "To reach a state where a company is making a profit.",
    example: "The startup aims to achieve profitability within three years."
  },
  {
    id: 9,
    term: "To meet demand",
    definition: "To supply enough products or services to satisfy customer needs.",
    example: "Factories are working overtime to meet the surging demand for electric vehicles."
  },
  {
    id: 10,
    term: "To innovate rapidly",
    definition: "To develop new ideas, products, or processes at a fast pace.",
    example: "The tech industry is characterized by its ability to innovate rapidly."
  }
];

// III. Business Phrasal Verbs
export const businessPhrasalVerbsList: VocabularyItem[] = [
  {
    id: 1,
    term: "Take off",
    definition: "To become successful or popular very quickly.",
    example: "The new app really took off after its launch."
  },
  {
    id: 2,
    term: "Set up",
    definition: "To establish or start a business or organization.",
    example: "She decided to set up her own consulting firm."
  },
  {
    id: 3,
    term: "Branch out",
    definition: "To start doing something new or different.",
    example: "The restaurant chain is planning to branch out into catering."
  },
  {
    id: 4,
    term: "Buy out",
    definition: "To purchase all the shares in a company.",
    example: "A larger corporation bought out the struggling tech company."
  },
  {
    id: 5,
    term: "Carry out",
    definition: "To perform or complete a task.",
    example: "The team will carry out a market analysis."
  },
  {
    id: 6,
    term: "Cut back (on something)",
    definition: "To reduce the amount of something.",
    example: "The company had to cut back on its advertising budget."
  },
  {
    id: 7,
    term: "Grow into",
    definition: "To develop and become successful in a particular role or business.",
    example: "The small bakery has grown into a successful chain."
  },
  {
    id: 8,
    term: "Take on",
    definition: "To accept new responsibilities or employees.",
    example: "The firm is taking on more staff to handle the increased workload."
  }
];

// IV. Business Idioms
export const businessIdiomsList: VocabularyItem[] = [
  {
    id: 1,
    term: "The bottom line",
    definition: "The most important factor; the final result or profit.",
    example: "The bottom line is that we need to increase sales."
  },
  {
    id: 2,
    term: "To go the extra mile",
    definition: "To make a special effort to achieve something.",
    example: "Our customer service team always goes the extra mile."
  },
  {
    id: 3,
    term: "To be in the red",
    definition: "To be in debt; to owe money.",
    example: "The company has been in the red for two consecutive quarters."
  },
  {
    id: 4,
    term: "To make ends meet",
    definition: "To earn just enough money to live on.",
    example: "Many families struggle to make ends meet."
  },
  {
    id: 5,
    term: "To think outside the box",
    definition: "To think creatively and unconventionally.",
    example: "We need to think outside the box to solve this problem."
  },
  {
    id: 6,
    term: "To get the ball rolling",
    definition: "To start something, especially a project or activity.",
    example: "Let's get the ball rolling on this new marketing campaign."
  },
  {
    id: 7,
    term: "To have a finger in every pie",
    definition: "To be involved in many different activities or businesses.",
    example: "He has a finger in every pie in the tech industry."
  },
  {
    id: 8,
    term: "To keep an eye on",
    definition: "To watch or monitor something carefully.",
    example: "We need to keep an eye on our competitors' activities."
  }
];

// V. Other Essential Business Terms
export const otherBusinessTermsList: VocabularyItem[] = [
  {
    id: 1,
    term: "Mergers & Acquisitions (M&A)",
    definition: "The process of combining companies or buying them out.",
    example: "The tech giant announced a major M&A deal to expand its software portfolio."
  },
  {
    id: 2,
    term: "Intellectual Property (IP)",
    definition: "Creations of the mind, such as inventions, artistic works, designs, and symbols.",
    example: "Software companies heavily protect their intellectual property against copyright infringement."
  },
  {
    id: 3,
    term: "Supply chain",
    definition: "The entire process of making and selling a product, including everything from the raw materials to the final sale.",
    example: "Global supply chain disruptions caused major delays in product deliveries."
  },
  {
    id: 4,
    term: "Venture capital",
    definition: "Funding provided by investors to startups and small businesses with perceived long-term growth potential.",
    example: "The AI startup successfully secured venture capital funding for its seed round."
  },
  {
    id: 5,
    term: "Gross Domestic Product (GDP)",
    definition: "The total monetary or market value of all the finished goods and services produced within a country's borders in a specific time period.",
    example: "An increase in national GDP indicates economic growth and higher productivity."
  },
  {
    id: 6,
    term: "Return on Investment (ROI)",
    definition: "A performance measure used to evaluate the efficiency of an investment or compare the efficiency of a number of different investments.",
    example: "Marketing teams analyze campaign metrics to calculate the expected return on investment."
  }
];

// ---------------------------------------------------------------------------
// 3. MASTER COLLECTION EXPORT
// ---------------------------------------------------------------------------
export const businessVocabularyToolkit: VocabularySection[] = [
  {
    id: "toolkit-ielts",
    sectionTitle: "I. COMPREHENSIVE BUSINESS VOCABULARY TOOLKIT FOR IELTS",
    items: businessVocabularyList
  },
  {
    id: "collocations",
    sectionTitle: "II. BUSINESS COLLOCATIONS",
    items: businessCollocationsList
  },
  {
    id: "phrasal-verbs",
    sectionTitle: "III. BUSINESS PHRASAL VERBS",
    items: businessPhrasalVerbsList
  },
  {
    id: "idioms",
    sectionTitle: "IV. BUSINESS IDIOMS",
    items: businessIdiomsList
  },
  {
    id: "other-terms",
    sectionTitle: "V. OTHER ESSENTIAL BUSINESS TERMS",
    items: otherBusinessTermsList
  }
];
