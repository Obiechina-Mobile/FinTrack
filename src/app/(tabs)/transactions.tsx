import React, { useState, useMemo } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Search, Plus, ArrowDownLeft, ArrowUpRight, RefreshCw } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { TransactionType } from '../../types';
import { TransactionItem } from '../../components/financial/TransactionItem';
import { Shadows } from '../../constants/theme';
import { formatCurrency } from '../../utils/formatters';
import { useFinance } from '../../contexts/FinanceContext';

export default function TransactionsScreen() {
  const router = useRouter();
  const { transactions, isLoading, error, refresh } = useFinance();
  const [activeFilter, setActiveFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter and search transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesFilter =
        activeFilter === 'all' || tx.type === activeFilter;
      const matchesSearch =
        tx.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.account.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery, transactions]);

  // Aggregate totals
  const totalFilteredIncome = useMemo(() => {
    return transactions
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  const totalFilteredExpense = useMemo(() => {
    return transactions
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerContainer}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Transactions</Text>
          <TouchableOpacity
            style={styles.addBtnSmall}
            activeOpacity={0.8}
            onPress={() => router.push('/add-transaction')}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        {/* Search Input Bar */}
        <View style={styles.searchBar}>
          <Search size={18} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search transactions..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        </View>

        {/* Filter Pills (All, Income, Expenses) */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterPill,
              activeFilter === 'all' && styles.filterPillActive,
            ]}
            onPress={() => setActiveFilter('all')}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === 'all' && styles.filterTextActive,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterPill,
              activeFilter === 'income' && styles.filterPillActive,
            ]}
            onPress={() => setActiveFilter('income')}
          >
            <ArrowDownLeft
              size={14}
              color={activeFilter === 'income' ? '#FFFFFF' : '#16A34A'}
              style={{ marginRight: 4 }}
            />
            <Text
              style={[
                styles.filterText,
                activeFilter === 'income' && styles.filterTextActive,
              ]}
            >
              Income
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterPill,
              activeFilter === 'expense' && styles.filterPillActive,
            ]}
            onPress={() => setActiveFilter('expense')}
          >
            <ArrowUpRight
              size={14}
              color={activeFilter === 'expense' ? '#FFFFFF' : '#DC2626'}
              style={{ marginRight: 4 }}
            />
            <Text
              style={[
                styles.filterText,
                activeFilter === 'expense' && styles.filterTextActive,
              ]}
            >
              Expenses
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {error && (
          <TouchableOpacity style={styles.errorBanner} onPress={() => void refresh()}>
            <Text style={styles.errorText}>{error}</Text>
            <RefreshCw size={16} color="#DC2626" />
          </TouchableOpacity>
        )}
        {/* Quick Summary Banner */}
        <View style={styles.summaryBar}>
          <View style={styles.summaryCol}>
            <Text style={styles.summaryLabel}>Total Income</Text>
            <Text style={[styles.summaryVal, { color: '#16A34A' }]}>
              +{formatCurrency(totalFilteredIncome)}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryCol}>
            <Text style={styles.summaryLabel}>Total Expenses</Text>
            <Text style={[styles.summaryVal, { color: '#DC2626' }]}>
              -{formatCurrency(totalFilteredExpense)}
            </Text>
          </View>
        </View>

        {/* Transaction List Card */}
        <View style={[styles.listCard, Shadows.card]}>
          {isLoading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator color="#16A34A" />
            </View>
          ) : filteredTransactions.length > 0 ? (
            filteredTransactions.map((tx, index) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                showBorder={index < filteredTransactions.length - 1}
                onPress={() =>
                  router.push({ pathname: '/add-transaction', params: { id: tx.id } })
                }
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>
                {searchQuery || activeFilter !== 'all'
                  ? 'No transactions found'
                  : 'No saved transactions yet'}
              </Text>
              <Text style={styles.emptySub}>
                {searchQuery || activeFilter !== 'all'
                  ? 'Try adjusting your search query or filter'
                  : 'Add a transaction to start tracking your finances.'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#F7F9FC',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#172033',
    letterSpacing: -0.4,
  },
  addBtnSmall: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#172033',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#718096',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#E2E8F0',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#718096',
    fontWeight: '500',
    marginBottom: 2,
  },
  summaryVal: {
    fontSize: 15,
    fontWeight: '700',
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#172033',
  },
  emptySub: {
    fontSize: 13,
    color: '#718096',
    marginTop: 4,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorText: {
    color: '#B91C1C',
    flex: 1,
    marginRight: 8,
    fontSize: 13,
  },
});
