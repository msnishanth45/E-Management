import React, { createContext, useState, useContext, ReactNode, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- TYPES ---
export type Expense = {
  id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
};

export type Income = {
  id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
};

type ExpensesContextType = {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, "id">) => void;
  updateExpense: (id: string, updated: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  incomes: Income[];
  addIncome: (income: Omit<Income, "id">) => void;
  updateIncome: (id: string, updated: Partial<Income>) => void;
  deleteIncome: (id: string) => void;
};

const STORAGE_KEY_EXPENSES = '@expense_calculator_expenses';
const STORAGE_KEY_INCOMES = '@expense_calculator_incomes';
const STORAGE_KEY_CC_DUEDATE = '@expense_calculator_cc_due_date';

export async function setCCDueDate(dateString: string) {
  await AsyncStorage.setItem(STORAGE_KEY_CC_DUEDATE, dateString);
}
export async function getCCDueDate(): Promise<string | null> {
  return await AsyncStorage.getItem(STORAGE_KEY_CC_DUEDATE);
}

const ExpensesContext = createContext<ExpensesContextType | undefined>(undefined);

export const ExpensesProvider = ({ children }: { children: ReactNode }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const savedExpenses = await AsyncStorage.getItem(STORAGE_KEY_EXPENSES);
        const savedIncomes = await AsyncStorage.getItem(STORAGE_KEY_INCOMES);
        if (savedExpenses !== null) setExpenses(JSON.parse(savedExpenses));
        if (savedIncomes !== null) setIncomes(JSON.parse(savedIncomes));
      } catch (e) {
        console.error("Failed to load data from storage", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!loading) {
      AsyncStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
    }
  }, [expenses, loading]);
  useEffect(() => {
    if (!loading) {
      AsyncStorage.setItem(STORAGE_KEY_INCOMES, JSON.stringify(incomes));
    }
  }, [incomes, loading]);

  // ---- LOGIC: support date for add/update ----
  const addExpense = (expense: Omit<Expense, "id">) => {
    setExpenses(prev => [
      {
        id: Math.random().toString(36).slice(2),
        ...expense,
        date: expense.date ?? new Date().toISOString()
      },
      ...prev,
    ]);
  };
  const updateExpense = (id: string, updated: Partial<Expense>) => {
    setExpenses(prev => prev.map(e =>
      e.id === id ? { ...e, ...updated, date: updated.date ?? e.date } : e
    ));
  };
  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const addIncome = (income: Omit<Income, "id">) => {
    setIncomes(prev => [
      {
        id: Math.random().toString(36).slice(2),
        ...income,
        date: income.date ?? new Date().toISOString()
      },
      ...prev,
    ]);
  };
  const updateIncome = (id: string, updated: Partial<Income>) => {
    setIncomes(prev => prev.map(i =>
      i.id === id ? { ...i, ...updated, date: updated.date ?? i.date } : i
    ));
  };
  const deleteIncome = (id: string) => {
    setIncomes(prev => prev.filter(i => i.id !== id));
  };

  if (loading) return null;

  return (
    <ExpensesContext.Provider value={{
      expenses, addExpense, updateExpense, deleteExpense,
      incomes, addIncome, updateIncome, deleteIncome
    }}>
      {children}
    </ExpensesContext.Provider>
  );
};

export const useExpenses = () => {
  const context = useContext(ExpensesContext);
  if (!context) throw new Error("useExpenses must be used within an ExpensesProvider");
  return context;
};
