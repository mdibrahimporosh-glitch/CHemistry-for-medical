export interface LogEntry {
  expr: string;
  value: string;
  tip: string;
}

export interface KelvinEntry {
  celsius: string;
  kelvin: string;
}

export interface GasConstantEntry {
  value: string;
  unit: string;
  usage: string;
}

export interface MolarMassEntry {
  formula: string;
  name: string;
  mass: number;
}

export const LOG_VALUES: LogEntry[] = [
  { expr: 'log 1', value: '0.00', tip: '১ এর লগ শূন্য' },
  { expr: 'log 2', value: '0.30', tip: 'সবচেয়ে বেশি কাজে লাগে' },
  { expr: 'log 3', value: '0.48', tip: 'প্রায় 0.477' },
  { expr: 'log 4', value: '0.60', tip: '2 × log 2' },
  { expr: 'log 5', value: '0.70', tip: '1 − log 2' },
  { expr: 'log 6', value: '0.78', tip: 'log 2 + log 3' },
  { expr: 'log 7', value: '0.85', tip: 'প্রায় 0.845' },
  { expr: 'log 8', value: '0.90', tip: '3 × log 2' },
  { expr: 'log 9', value: '0.95', tip: '2 × log 3' },
  { expr: 'log 10', value: '1.00', tip: 'ভিত্তি ১০' },
];

export const KELVIN_SHORTCUTS: KelvinEntry[] = [
  { celsius: '0°C', kelvin: '273 K' },
  { celsius: '7°C', kelvin: '280 K' },
  { celsius: '17°C', kelvin: '290 K' },
  { celsius: '25°C', kelvin: '298 K' },
  { celsius: '27°C', kelvin: '300 K' },
  { celsius: '77°C', kelvin: '350 K' },
  { celsius: '127°C', kelvin: '400 K' },
  { celsius: '177°C', kelvin: '450 K' },
  { celsius: '327°C', kelvin: '600 K' },
];

export const GAS_CONSTANTS: GasConstantEntry[] = [
  { value: '0.0821', unit: 'L·atm·mol⁻¹K⁻¹', usage: 'লিটার-অ্যাটমোস্ফিয়ার ও Kₚ/K_c অঙ্কে' },
  { value: '8.314', unit: 'J·mol⁻¹K⁻¹', usage: 'SI এককে শক্তি, RMS বেগ ও তাপরসায়নে' },
  { value: '1.987 ≈ 2', unit: 'cal·mol⁻¹K⁻¹', usage: 'ক্যালরি এককে তাপশক্তি অঙ্কে' },
  { value: '8.314 × 10⁷', unit: 'erg·mol⁻¹K⁻¹', usage: 'CGS এককে শক্তির হিসাবে' },
];

export const GAS_MOLAR_MASSES: MolarMassEntry[] = [
  { formula: 'H₂', name: 'হাইড্রোজেন', mass: 2 },
  { formula: 'He', name: 'হিলিয়াম', mass: 4 },
  { formula: 'CH₄', name: 'মিথেন', mass: 16 },
  { formula: 'NH₃', name: 'অ্যামোনিয়া', mass: 17 },
  { formula: 'H₂O', name: 'জলীয় বাষ্প', mass: 18 },
  { formula: 'N₂', name: 'নাইট্রোজেন', mass: 28 },
  { formula: 'CO', name: 'কার্বন মনোক্সাইড', mass: 28 },
  { formula: 'O₂', name: 'অক্সিজেন', mass: 32 },
  { formula: 'CO₂', name: 'কার্বন ডাইঅক্সাইড', mass: 44 },
  { formula: 'SO₂', name: 'সালফার ডাইঅক্সাইড', mass: 64 },
];
