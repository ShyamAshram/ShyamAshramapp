export type PlanNombre =
  | 'Anualidad'
  | '6 meses'
  | '3 meses'
  | 'Ilimitado'
  | '4 clases'
  | '1 clase'
  | 'No tienes un plan';

export const NO_PLAN: PlanNombre = 'No tienes un plan';

export const PLANES_DURACION: Record<PlanNombre, number> = {
  'Anualidad': 365,
  '6 meses': 186,
  '3 meses': 93,
  'Ilimitado': 30,
  '4 clases': 4,
  '1 clase': 1,
  [NO_PLAN]: 0,
};

export const PLAN_ITEMS: { label: string; value: PlanNombre }[] = [
  { label: 'Anualidad (365 días)', value: 'Anualidad' },
  { label: '6 meses', value: '6 meses' },
  { label: '3 meses', value: '3 meses' },
  { label: 'Ilimitado (30 días)', value: 'Ilimitado' },
  { label: '4 clases (4 días)', value: '4 clases' },
  { label: '1 clase (1 día)', value: '1 clase' },
  { label: NO_PLAN, value: NO_PLAN },
];

// Regla de negocio: "sin plan" no bloquea la inscripción, solo avisa
export const hasNoPlan = (plan?: string, planDuration?: number) =>
  !plan || plan === NO_PLAN || (planDuration ?? 0) <= 0;