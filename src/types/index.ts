export type ClothingCategory = 'Masculino' | 'Feminino' | 'Unissex';

/**
 * Grade dinâmica de tamanhos: qualquer identificação textual
 * (numérica, alfabética, infantil etc.) com sua quantidade de peças.
 */
export interface BatchSize {
  tamanho: string;
  quantidade: number;
}

export type BatchStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface Batch {
  id: string;
  name: string;
  /** Código de referência livre (aceita qualquer caractere). */
  reference: string;
  receivedDate: string; // YYYY-MM-DD (data base para filtros mensais/anuais)
  startedAt: string; // ISO datetime de início
  completedAt: string | null; // ISO datetime de conclusão (null enquanto em andamento ou legado sem data)
  status: BatchStatus;
  category: ClothingCategory;
  unitPrice: number;
  sizes: BatchSize[];
  totalPieces: number;
  totalValue: number;
  createdAt: string;
}

export interface BatchInput {
  name: string;
  reference: string;
  receivedDate: string;
  category: ClothingCategory;
  unitPrice: number;
  sizes: BatchSize[];
}

export type ExpenseCategory = 'Tecidos' | 'Linhas' | 'Aviamentos' | 'Manutenção' | 'Outros';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: ExpenseCategory;
  createdAt: string;
}

export interface ExpenseInput {
  description: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
}

export interface ExpenseFilters {
  month: number | null;
  year: number | null;
  category: ExpenseCategory | null;
  search: string;
}

export interface AuthSession {
  username: string;
  token: string;
  loggedInAt: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  accentColor: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface HistoryFilters {
  month: number | null; // 1-12 ou null para todos
  year: number | null;  // ex: 2026 ou null para todos
  status: BatchStatus | 'ALL';
  search: string;
}
