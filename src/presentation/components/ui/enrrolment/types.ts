export interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  planDuration: number;
}

export interface ClassSchedule {
  _id: string;
  name: string;
  dayOfWeek: string;
  time: string;
  instructor: string;
}

export type Step = 'start' | 'new' | 'search' | 'plan' | 'class' | 'confirm' | 'done';
export type Origin = 'new' | 'existing';