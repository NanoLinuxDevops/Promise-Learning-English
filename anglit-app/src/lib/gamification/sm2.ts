import type { SM2Card, SM2Quality } from "@/types";

/**
 * SM-2 Spaced Repetition Algorithm
 *
 * Quality ratings:
 * 1 = "Again" (complete failure)
 * 3 = "Hard" (correct with difficulty)
 * 5 = "Easy" (perfect recall)
 *
 * Formula:
 * EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02))
 * I(1) = 1, I(2) = 3, I(n) = I(n-1) * EF'
 * EF must be >= 1.3
 */
export function updateSM2(
  card: SM2Card,
  quality: SM2Quality
): SM2Card {
  let { ease_factor, interval_days, repetitions } = card;

  if (quality < 3) {
    // Failed — reset
    repetitions = 0;
    interval_days = 1;
  } else {
    // Successful recall
    if (repetitions === 0) {
      interval_days = 1;
    } else if (repetitions === 1) {
      interval_days = 3;
    } else {
      interval_days = Math.round(interval_days * ease_factor);
    }
    repetitions += 1;
  }

  // Update ease factor
  ease_factor =
    ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

  // Clamp minimum
  if (ease_factor < 1.3) {
    ease_factor = 1.3;
  }

  // Round to 2 decimal places
  ease_factor = Math.round(ease_factor * 100) / 100;

  // Calculate next review date
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval_days);

  return {
    ease_factor,
    interval_days,
    repetitions,
    next_review: nextReview.toISOString(),
  };
}

/**
 * Create a new SM-2 card with defaults
 */
export function createDefaultSM2Card(): SM2Card {
  return {
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
    next_review: new Date().toISOString(),
  };
}

/**
 * Check if a card is due for review
 */
export function isDueForReview(card: SM2Card): boolean {
  return new Date(card.next_review) <= new Date();
}
