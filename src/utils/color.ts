import { UnitGrade, type RGB } from '../types/unit';

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

export function classifyGrade(rgb: RGB): UnitGrade {
  const s = rgb.r + rgb.g + rgb.b;
  if (s >= 735) return UnitGrade.GENESIS;
  if (s >= 600) return UnitGrade.HIGH_LIGHT;
  if (s >= 150) return UnitGrade.GENERAL;
  if (s >= 30) return UnitGrade.LOW_LIGHT;
  return UnitGrade.VOID;
}

export function gradeColor(grade: UnitGrade): string {
  switch (grade) {
    case UnitGrade.GENESIS: return '#FFD700';
    case UnitGrade.HIGH_LIGHT: return '#FF8C00';
    case UnitGrade.GENERAL: return '#A0A0A0';
    case UnitGrade.LOW_LIGHT: return '#6A5ACD';
    case UnitGrade.VOID: return '#1A1A2E';
  }
}
