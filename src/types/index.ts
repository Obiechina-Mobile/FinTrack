export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'education'
  | 'other';

export interface Transaction {
  id: string;
  title: string;
  category: TransactionCategory;
  categoryLabel: string;
  amount: number;
  type: TransactionType;
  date: string;
  formattedDate: string;
  account: string;
  note?: string;
}

export interface Budget {
  id: string;
  category: TransactionCategory;
  categoryLabel: string;
  allocatedAmount: number;
  spentAmount: number;
  color: string;
  iconName: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  targetDateValue?: string;
  category: string;
  iconName: string;
  color: string;
}

export interface UserProfile {
  name: string;
  greetingName: string;
  email: string;
  avatarUrl: string;
  currency: string;
  currencySymbol: string;
  monthlyIncome: number;
  monthlyExpense: number;
  totalBalance: number;
  totalSavings: number;
}

export interface CashFlowDataPoint {
  period: string; // e.g. "W1", "W2"
  income: number;
  expense: number;
}

export interface SpendingCategorySummary {
  category: string;
  percentage: number;
  amount: number;
  color: string;
}

export type TransactionInput = Omit<Transaction, 'id' | 'categoryLabel' | 'formattedDate'>;

export interface BudgetInput {
  category: TransactionCategory;
  allocatedAmount: number;
  periodStart?: string;
  color?: string;
  iconName?: string;
}

export interface SavingsGoalInput {
  name: string;
  targetAmount: number;
  targetDate: string | null;
  category: string;
  iconName: string;
  color: string;
}

export interface GoalContributionInput {
  goalId: string;
  amount: number;
  contributionDate?: string;
  note?: string;
}
