import { UnitGrade, type RGB } from '../../types/unit';

/** Calculate unit grade based on total RGB. */
export function calculateGrade(rgb: RGB): UnitGrade {
  const total = rgb.r + rgb.g + rgb.b;

  if (total >= 735) return UnitGrade.GENESIS;
  if (total >= 600) return UnitGrade.HIGH_LIGHT;
  if (total >= 150) return UnitGrade.GENERAL;
  if (total >= 30) return UnitGrade.LOW_LIGHT;
  return UnitGrade.VOID;
}

/** Check if a unit can be promoted from General to High Light at awakening altar. */
export function canPromote(rgb: RGB): boolean {
  const total = rgb.r + rgb.g + rgb.b;
  return total >= 500 && calculateGrade(rgb) === UnitGrade.GENERAL;
}

/** Promote unit: boost RGB by 40 each to push into High Light range. */
export function getPromotionRgb(rgb: RGB): RGB {
  return {
    r: Math.min(255, rgb.r + 40),
    g: Math.min(255, rgb.g + 40),
    b: Math.min(255, rgb.b + 40),
  };
}
