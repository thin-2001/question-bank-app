import { Question } from './types';

declare global {
  interface Window {
    electronAPI: {
      getAll: () => Promise<Question[]>;
      save: (question: Question) => Promise<void>;
      delete: (id: string) => Promise<void>;
      backup: () => Promise<string>;
      restoreMerge: () => Promise<boolean | null>; //mới thêm đoạn này
      clearAll: () => Promise<void>;
      saveExamFiles?: (data: any) => Promise<boolean>;
    };
  }
}

export class DatabaseService {
  async init(): Promise<void> {
    // Database is initialized in Electron main process
    return Promise.resolve();
  }

  async getAll(): Promise<Question[]> {
    try {
      return await window.electronAPI.getAll();
    } catch (error) {
      console.error('Error getting all questions:', error);
      return [];
    }
  }

  async save(question: Question): Promise<void> {
    try {
      return await window.electronAPI.save(question);
    } catch (error) {
      console.error('Error saving question:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      return await window.electronAPI.delete(id);
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  async clearAll(): Promise<void> {
    try {
      return await window.electronAPI.clearAll();
    } catch (error) {
      console.error('Error clearing database:', error);
      throw error;
    }
  }

  async backup(): Promise<string> {
    try {
      return await window.electronAPI.backup();
    } catch (error) {
      console.error('Error backing up database:', error);
      throw error;
    }
  }

  //đang lỗi ở đây
  async restoreMerge() {
    return window.electronAPI.restoreMerge();
  }
}



export const db = new DatabaseService();