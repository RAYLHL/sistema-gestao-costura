import type { AppSettings, Batch, Expense } from '@/types';
import { normalizeLegacyBatch } from '@/domain/batchDomain';

const BATCHES_STORAGE_KEY = 'ateliefact_batches_v1';
const EXPENSES_STORAGE_KEY = 'ateliefact_expenses_v1';
const SETTINGS_STORAGE_KEY = 'ateliefact_settings_v1';

export interface IBatchRepository {
  getAll(): Promise<Batch[]>;
  saveAll(batches: Batch[]): Promise<void>;
  add(batch: Batch): Promise<Batch>;
  update(batch: Batch): Promise<Batch>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export interface IExpenseRepository {
  getAll(): Promise<Expense[]>;
  saveAll(expenses: Expense[]): Promise<void>;
  add(expense: Expense): Promise<Expense>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export interface ISettingsRepository {
  get(): AppSettings;
  save(settings: AppSettings): void;
}

class LocalStorageBatchRepository implements IBatchRepository {
  async getAll(): Promise<Batch[]> {
    try {
      const raw = localStorage.getItem(BATCHES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      let needsMigrationSave = false;
      const normalized = parsed.map((item) => {
        // Migra status/datas legadas e a grade fixa (objeto) para BatchSize[]
        if (
          !item.status ||
          !item.startedAt ||
          item.completedAt === undefined ||
          !Array.isArray(item.sizes)
        ) {
          needsMigrationSave = true;
        }
        return normalizeLegacyBatch(item);
      });

      if (needsMigrationSave) {
        await this.saveAll(normalized);
      }

      return normalized;
    } catch (error) {
      console.error('Erro ao ler lotes do LocalStorage:', error);
      return [];
    }
  }

  async saveAll(batches: Batch[]): Promise<void> {
    try {
      localStorage.setItem(BATCHES_STORAGE_KEY, JSON.stringify(batches));
    } catch (error) {
      console.error('Erro ao salvar lotes no LocalStorage:', error);
      throw new Error('Não foi possível salvar os dados localmente.');
    }
  }

  async add(batch: Batch): Promise<Batch> {
    const current = await this.getAll();
    const updated = [batch, ...current];
    await this.saveAll(updated);
    return batch;
  }

  async update(batch: Batch): Promise<Batch> {
    const current = await this.getAll();
    const updated = current.map((item) => (item.id === batch.id ? batch : item));
    await this.saveAll(updated);
    return batch;
  }

  async remove(id: string): Promise<void> {
    const current = await this.getAll();
    const updated = current.filter((item) => item.id !== id);
    await this.saveAll(updated);
  }

  async clear(): Promise<void> {
    localStorage.removeItem(BATCHES_STORAGE_KEY);
  }
}

class LocalStorageExpenseRepository implements IExpenseRepository {
  async getAll(): Promise<Expense[]> {
    try {
      const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Erro ao ler despesas do LocalStorage:', error);
      return [];
    }
  }

  async saveAll(expenses: Expense[]): Promise<void> {
    try {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
      console.error('Erro ao salvar despesas no LocalStorage:', error);
      throw new Error('Não foi possível salvar as despesas localmente.');
    }
  }

  async add(expense: Expense): Promise<Expense> {
    const current = await this.getAll();
    const updated = [expense, ...current];
    await this.saveAll(updated);
    return expense;
  }

  async remove(id: string): Promise<void> {
    const current = await this.getAll();
    const updated = current.filter((item) => item.id !== id);
    await this.saveAll(updated);
  }

  async clear(): Promise<void> {
    localStorage.removeItem(EXPENSES_STORAGE_KEY);
  }
}

class LocalStorageSettingsRepository implements ISettingsRepository {
  private readonly defaultSettings: AppSettings = {
    theme: 'dark',
    accentColor: '#7c3aed'
  };

  get(): AppSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return { ...this.defaultSettings };
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        accentColor:
          typeof parsed.accentColor === 'string' && parsed.accentColor
            ? parsed.accentColor
            : this.defaultSettings.accentColor
      };
    } catch {
      return { ...this.defaultSettings };
    }
  }

  save(settings: AppSettings): void {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  }
}

export const batchRepository: IBatchRepository = new LocalStorageBatchRepository();
export const expenseRepository: IExpenseRepository = new LocalStorageExpenseRepository();
export const settingsRepository: ISettingsRepository = new LocalStorageSettingsRepository();
