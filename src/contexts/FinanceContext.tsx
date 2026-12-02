import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { isSupabaseConfigured, supabase, supabaseConfigurationMessage } from '../lib/supabase';
import {
  sampleBudgets,
  sampleGoals,
  sampleTransactions,
} from '../data/sampleData';
import type {
  Budget,
  BudgetInput,
  GoalContributionInput,
  SavingsGoal,
  SavingsGoalInput,
  Transaction,
  TransactionInput,
} from '../types';

const CATEGORY_LABELS: Record<string, string> = {
  salary: 'Income',
  freelance: 'Income',
  investment: 'Income',
  food: 'Food & Dining',
  transport: 'Transport',
  shopping: 'Shopping',
  bills: 'Bills & Utilities',
  entertainment: 'Entertainment',
  health: 'Health',
  education: 'Education',
  other: 'Other',
};

interface FinanceContextValue {
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  isLoading: boolean;
  error: string | null;
  isConfigured: boolean;
  refresh: () => Promise<void>;
  createTransaction: (input: TransactionInput) => Promise<void>;
  updateTransaction: (id: string, input: TransactionInput) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  createBudget: (input: BudgetInput) => Promise<void>;
  updateBudget: (id: string, input: BudgetInput) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  createGoal: (input: SavingsGoalInput) => Promise<void>;
  updateGoal: (id: string, input: SavingsGoalInput) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  addGoalContribution: (input: GoalContributionInput) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function requireFinanceClient() {
  if (!supabase) {
    throw new Error(supabaseConfigurationMessage);
  }
  return supabase;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Unable to load financial records.';
}

function currentDate() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function formatDate(date: string) {
  const today = currentDate();
  if (date === today) return 'Today';
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = new Date(
    yesterday.getTime() - yesterday.getTimezoneOffset() * 60_000,
  )
    .toISOString()
    .slice(0, 10);
  if (date === yesterdayKey) return 'Yesterday';
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-NG', {
    month: 'short',
    day: 'numeric',
  });
}

function mapTransaction(row: Record<string, unknown>): Transaction {
  const category = String(row.category) as Transaction['category'];
  const date = String(row.transaction_date);
  return {
    id: String(row.id),
    title: String(row.title),
    category,
    categoryLabel: CATEGORY_LABELS[category] ?? category,
    amount: Number(row.amount),
    type: String(row.type) as Transaction['type'],
    date,
    formattedDate: formatDate(date),
    account: String(row.account),
    note: String(row.note ?? ''),
  };
}

function monthStart(date: string) {
  return `${date.slice(0, 7)}-01`;
}

function formatTargetDate(date: string | null) {
  return date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-NG', {
        month: 'short',
        year: 'numeric',
      })
    : 'No target date';
}

function recalculatePreviewBudgets(budgets: Budget[], transactions: Transaction[]) {
  return budgets.map((budget) => ({
    ...budget,
    spentAmount: transactions.reduce((total, transaction) => {
      if (
        transaction.type === 'expense' &&
        transaction.category === budget.category &&
        transaction.date <= currentDate()
      ) {
        return total + transaction.amount;
      }
      return total;
    }, 0),
  }));
}

function createPreviewId() {
  return `preview-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function mapBudget(row: Record<string, unknown>, transactions: Transaction[]): Budget {
  const category = String(row.category) as Budget['category'];
  const periodStart = String(row.period_start);
  const spentAmount = transactions.reduce((total, transaction) => {
    if (
      transaction.type === 'expense' &&
      transaction.category === category &&
      transaction.date >= periodStart &&
      transaction.date <= currentDate()
    ) {
      return total + transaction.amount;
    }
    return total;
  }, 0);
  return {
    id: String(row.id),
    category,
    categoryLabel: CATEGORY_LABELS[category] ?? category,
    allocatedAmount: Number(row.allocated_amount),
    spentAmount,
    color: String(row.color),
    iconName: String(row.icon_name),
  };
}

function mapGoal(row: Record<string, unknown>, contributions: Record<string, unknown>[]): SavingsGoal {
  const goalId = String(row.id);
  const savedAmount = contributions.reduce(
    (total, contribution) =>
      String(contribution.goal_id) === goalId ? total + Number(contribution.amount) : total,
    0,
  );
  const targetDate = row.target_date ? String(row.target_date) : '';
  return {
    id: goalId,
    name: String(row.name),
    targetAmount: Number(row.target_amount),
    savedAmount,
    targetDate: formatTargetDate(targetDate || null),
    targetDateValue: targetDate || undefined,
    category: String(row.category),
    iconName: String(row.icon_name),
    color: String(row.color),
  };
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user, isPreview } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);
  const userId = user?.id;
  const isConfigured = isSupabaseConfigured;
  const previewMode = isPreview && __DEV__;

  const refresh = useCallback(async () => {
    const request = ++requestId.current;
    if (previewMode) {
      setIsLoading(false);
      setError(null);
      return;
    }
    if (!userId || !supabase) {
      setTransactions([]);
      setBudgets([]);
      setGoals([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const [transactionResult, budgetResult, goalResult, contributionResult] = await Promise.all([
        supabase
          .from('transactions')
          .select('id,title,category,amount,type,transaction_date,account,note')
          .order('transaction_date', { ascending: false }),
        supabase
          .from('budgets')
          .select('id,category,allocated_amount,period_start,color,icon_name')
          .eq('period_start', monthStart(currentDate()))
          .order('period_start', { ascending: false }),
        supabase
          .from('savings_goals')
          .select('id,name,target_amount,target_date,category,icon_name,color')
          .order('created_at', { ascending: false }),
        supabase.from('goal_contributions').select('goal_id,amount'),
      ]);
      const queryError =
        transactionResult.error ??
        budgetResult.error ??
        goalResult.error ??
        contributionResult.error;
      if (queryError) throw queryError;
      if (request !== requestId.current) return;

      const nextTransactions = (transactionResult.data ?? []).map((row) =>
        mapTransaction(row as Record<string, unknown>),
      );
      const contributionRows = (contributionResult.data ?? []) as Record<string, unknown>[];
      setTransactions(nextTransactions);
      setBudgets(
        (budgetResult.data ?? []).map((row) =>
          mapBudget(row as Record<string, unknown>, nextTransactions),
        ),
      );
      setGoals(
        (goalResult.data ?? []).map((row) =>
          mapGoal(row as Record<string, unknown>, contributionRows),
        ),
      );
    } catch (loadError) {
      if (request === requestId.current) setError(getErrorMessage(loadError));
    } finally {
      if (request === requestId.current) setIsLoading(false);
    }
  }, [previewMode, userId]);

  useEffect(() => {
    if (previewMode) {
      setTransactions(
        sampleTransactions.map((transaction) => ({
          ...transaction,
          formattedDate: formatDate(transaction.date),
        })),
      );
      setBudgets(sampleBudgets.map((budget) => ({ ...budget })));
      setGoals(sampleGoals.map((goal) => ({ ...goal })));
      setIsLoading(false);
      setError(null);
      return () => {
        requestId.current += 1;
      };
    }

    void refresh();
    return () => {
      requestId.current += 1;
    };
  }, [previewMode, refresh]);

  const withRefresh = useCallback(
    async (operation: () => PromiseLike<{ error: { message: string } | null }>) => {
      setError(null);
      const result = await operation();
      if (result.error) {
        setError(result.error.message);
        throw result.error;
      }
      await refresh();
    },
    [refresh],
  );

  const createTransaction = useCallback(
    async (input: TransactionInput) => {
      if (previewMode) {
        const transaction: Transaction = {
          ...input,
          id: createPreviewId(),
          title: input.title.trim(),
          categoryLabel: CATEGORY_LABELS[input.category] ?? input.category,
          formattedDate: formatDate(input.date),
          account: input.account.trim(),
          note: input.note?.trim() ?? '',
        };
        const nextTransactions = [transaction, ...transactions];
        setTransactions(nextTransactions);
        setBudgets(recalculatePreviewBudgets(budgets, nextTransactions));
        return;
      }

      const client = requireFinanceClient();
      if (!userId) throw new Error('You must be signed in to save transactions.');
      await withRefresh(() =>
        client.from('transactions').insert({
          user_id: userId,
          title: input.title.trim(),
          category: input.category,
          amount: input.amount,
          type: input.type,
          transaction_date: input.date,
          account: input.account.trim(),
          note: input.note?.trim() ?? '',
        }).select('id').single(),
      );
    },
    [budgets, previewMode, transactions, userId, withRefresh],
  );

  const updateTransaction = useCallback(
    async (id: string, input: TransactionInput) => {
      if (previewMode) {
        if (!transactions.some((transaction) => transaction.id === id)) {
          throw new Error('This preview transaction could not be found.');
        }
        const nextTransactions = transactions.map((transaction) =>
          transaction.id === id
            ? {
                ...input,
                id,
                title: input.title.trim(),
                categoryLabel: CATEGORY_LABELS[input.category] ?? input.category,
                formattedDate: formatDate(input.date),
                account: input.account.trim(),
                note: input.note?.trim() ?? '',
              }
            : transaction,
        );
        setTransactions(nextTransactions);
        setBudgets(recalculatePreviewBudgets(budgets, nextTransactions));
        return;
      }

      const client = requireFinanceClient();
      await withRefresh(() =>
        client
          .from('transactions')
          .update({
            title: input.title.trim(),
            category: input.category,
            amount: input.amount,
            type: input.type,
            transaction_date: input.date,
            account: input.account.trim(),
            note: input.note?.trim() ?? '',
          })
          .eq('id', id)
          .select('id')
          .single(),
      );
    },
    [budgets, previewMode, transactions, withRefresh],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (previewMode) {
        if (!transactions.some((transaction) => transaction.id === id)) {
          throw new Error('This preview transaction could not be found.');
        }
        const nextTransactions = transactions.filter((transaction) => transaction.id !== id);
        setTransactions(nextTransactions);
        setBudgets(recalculatePreviewBudgets(budgets, nextTransactions));
        return;
      }

      const client = requireFinanceClient();
      await withRefresh(() =>
        client.from('transactions').delete().eq('id', id).select('id').single(),
      );
    },
    [budgets, previewMode, transactions, withRefresh],
  );

  const createBudget = useCallback(
    async (input: BudgetInput) => {
      if (previewMode) {
        if (budgets.some((budget) => budget.category === input.category)) {
          throw new Error('A preview budget already exists for this category.');
        }
        const nextBudget: Budget = {
          id: createPreviewId(),
          category: input.category,
          categoryLabel: CATEGORY_LABELS[input.category] ?? input.category,
          allocatedAmount: input.allocatedAmount,
          spentAmount: 0,
          color: input.color ?? '#16A34A',
          iconName: input.iconName ?? 'wallet',
        };
        setBudgets(
          recalculatePreviewBudgets([...budgets, nextBudget], transactions),
        );
        return;
      }

      const client = requireFinanceClient();
      if (!userId) throw new Error('You must be signed in to save budgets.');
      await withRefresh(() =>
        client.from('budgets').insert({
          user_id: userId,
          category: input.category,
          allocated_amount: input.allocatedAmount,
          period_start: input.periodStart ?? monthStart(currentDate()),
          color: input.color ?? '#16A34A',
          icon_name: input.iconName ?? 'wallet',
        }).select('id').single(),
      );
    },
    [budgets, previewMode, transactions, userId, withRefresh],
  );

  const updateBudget = useCallback(
    async (id: string, input: BudgetInput) => {
      if (previewMode) {
        if (!budgets.some((budget) => budget.id === id)) {
          throw new Error('This preview budget could not be found.');
        }
        if (
          budgets.some(
            (budget) => budget.id !== id && budget.category === input.category,
          )
        ) {
          throw new Error('A preview budget already exists for this category.');
        }
        const nextBudgets = budgets.map((budget) =>
          budget.id === id
            ? {
                ...budget,
                category: input.category,
                categoryLabel: CATEGORY_LABELS[input.category] ?? input.category,
                allocatedAmount: input.allocatedAmount,
                color: input.color ?? '#16A34A',
                iconName: input.iconName ?? 'wallet',
              }
            : budget,
        );
        setBudgets(recalculatePreviewBudgets(nextBudgets, transactions));
        return;
      }

      const client = requireFinanceClient();
      await withRefresh(() =>
        client
          .from('budgets')
          .update({
            category: input.category,
            allocated_amount: input.allocatedAmount,
            period_start: input.periodStart ?? monthStart(currentDate()),
            color: input.color ?? '#16A34A',
            icon_name: input.iconName ?? 'wallet',
          })
          .eq('id', id)
          .select('id')
          .single(),
      );
    },
    [budgets, previewMode, transactions, withRefresh],
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      if (previewMode) {
        if (!budgets.some((budget) => budget.id === id)) {
          throw new Error('This preview budget could not be found.');
        }
        setBudgets(budgets.filter((budget) => budget.id !== id));
        return;
      }

      const client = requireFinanceClient();
      await withRefresh(() =>
        client.from('budgets').delete().eq('id', id).select('id').single(),
      );
    },
    [budgets, previewMode, withRefresh],
  );

  const createGoal = useCallback(
    async (input: SavingsGoalInput) => {
      if (previewMode) {
        setGoals([
          {
            ...input,
            id: createPreviewId(),
            savedAmount: 0,
            targetDate: formatTargetDate(input.targetDate),
            targetDateValue: input.targetDate ?? undefined,
          },
          ...goals,
        ]);
        return;
      }

      const client = requireFinanceClient();
      if (!userId) throw new Error('You must be signed in to save goals.');
      await withRefresh(() =>
        client.from('savings_goals').insert({
          user_id: userId,
          name: input.name.trim(),
          target_amount: input.targetAmount,
          target_date: input.targetDate,
          category: input.category.trim(),
          icon_name: input.iconName,
          color: input.color,
        }).select('id').single(),
      );
    },
    [goals, previewMode, userId, withRefresh],
  );

  const updateGoal = useCallback(
    async (id: string, input: SavingsGoalInput) => {
      if (previewMode) {
        if (!goals.some((goal) => goal.id === id)) {
          throw new Error('This preview goal could not be found.');
        }
        setGoals(
          goals.map((goal) =>
            goal.id === id
              ? {
                  ...goal,
                  ...input,
                  targetDate: formatTargetDate(input.targetDate),
                  targetDateValue: input.targetDate ?? undefined,
                }
              : goal,
          ),
        );
        return;
      }

      const client = requireFinanceClient();
      await withRefresh(() =>
        client
          .from('savings_goals')
          .update({
            name: input.name.trim(),
            target_amount: input.targetAmount,
            target_date: input.targetDate,
            category: input.category.trim(),
            icon_name: input.iconName,
            color: input.color,
          })
          .eq('id', id)
          .select('id')
          .single(),
      );
    },
    [goals, previewMode, withRefresh],
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      if (previewMode) {
        if (!goals.some((goal) => goal.id === id)) {
          throw new Error('This preview goal could not be found.');
        }
        setGoals(goals.filter((goal) => goal.id !== id));
        return;
      }

      const client = requireFinanceClient();
      await withRefresh(() =>
        client.from('savings_goals').delete().eq('id', id).select('id').single(),
      );
    },
    [goals, previewMode, withRefresh],
  );

  const addGoalContribution = useCallback(
    async (input: GoalContributionInput) => {
      if (previewMode) {
        if (!goals.some((goal) => goal.id === input.goalId)) {
          throw new Error('This preview goal could not be found.');
        }
        setGoals(
          goals.map((goal) =>
            goal.id === input.goalId
              ? { ...goal, savedAmount: goal.savedAmount + input.amount }
              : goal,
          ),
        );
        return;
      }

      const client = requireFinanceClient();
      if (!userId) throw new Error('You must be signed in to contribute to goals.');
      await withRefresh(() =>
        client.from('goal_contributions').insert({
          user_id: userId,
          goal_id: input.goalId,
          amount: input.amount,
          contribution_date: input.contributionDate ?? currentDate(),
          note: input.note?.trim() ?? '',
        }).select('id').single(),
      );
    },
    [goals, previewMode, userId, withRefresh],
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      transactions,
      budgets,
      goals,
      isLoading,
      error: previewMode ? null : isConfigured ? error : supabaseConfigurationMessage,
      isConfigured,
      refresh,
      createTransaction,
      updateTransaction,
      deleteTransaction,
      createBudget,
      updateBudget,
      deleteBudget,
      createGoal,
      updateGoal,
      deleteGoal,
      addGoalContribution,
    }),
    [
      transactions,
      budgets,
      goals,
      isLoading,
      previewMode,
      error,
      refresh,
      createTransaction,
      updateTransaction,
      deleteTransaction,
      createBudget,
      updateBudget,
      deleteBudget,
      createGoal,
      updateGoal,
      deleteGoal,
      addGoalContribution,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within FinanceProvider.');
  return context;
}
