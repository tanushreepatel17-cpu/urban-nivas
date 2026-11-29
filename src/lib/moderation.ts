export interface ModerationSignal {
  code: "EXPOSED_PHONE_PII" | "DUPLICATE_SIMILARITY" | "PRICE_ANOMALY_SIGNAL";
  severity: "warning" | "review";
  message: string;
}

const INDIAN_PHONE_REGEX = /(?:\+91[\s-]?)?[6-9]\d{9}\b/g;

/**
 * Strips raw 10-digit Indian mobile numbers from public requirement/listing text
 * so private contact info does not leak in public APIs or HTML (Spec Section 7 & 10).
 */
export function maskExposedPhones(text: string): {
  maskedText: string;
  hadExposedPhone: boolean;
} {
  let hadExposedPhone = false;
  const maskedText = text.replace(INDIAN_PHONE_REGEX, () => {
    hadExposedPhone = true;
    return "[contact hidden — use Connect Privately]";
  });
  return { maskedText, hadExposedPhone };
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2)
  );
}

export function jaccardSimilarity(a: string, b: string): number {
  const setA = tokenize(a);
  const setB = tokenize(b);
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Computes advisory moderation signals (never auto-bans; routed to human moderation).
 */
export function detectListingSignals(params: {
  title: string;
  description: string;
  priceValue: number;
  intent: string;
  existingTitles?: string[];
}): ModerationSignal[] {
  const signals: ModerationSignal[] = [];

  if (INDIAN_PHONE_REGEX.test(`${params.title} ${params.description}`)) {
    signals.push({
      code: "EXPOSED_PHONE_PII",
      severity: "warning",
      message: "Detected phone number in public text; masked to protect privacy.",
    });
  }

  if (params.existingTitles && params.existingTitles.length > 0) {
    const candidateText = `${params.title} ${params.description}`;
    const maxSim = params.existingTitles.reduce((max, existing) => {
      const sim = jaccardSimilarity(candidateText, existing);
      return sim > max ? sim : max;
    }, 0);

    if (maxSim >= 0.72) {
      signals.push({
        code: "DUPLICATE_SIMILARITY",
        severity: "review",
        message: "High text similarity with an existing active listing in this city.",
      });
    }
  }

  // Price anomalies are signals for review, not proof of fraud (Spec Section 10)
  if (params.intent === "RENT" && params.priceValue > 0 && params.priceValue < 1000) {
    signals.push({
      code: "PRICE_ANOMALY_SIGNAL",
      severity: "review",
      message: "Unusually low monthly rent flagged for human moderation check.",
    });
  }

  return signals;
}
