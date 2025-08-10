import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Button,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { MaterialIcons } from '@expo/vector-icons';
import { useExpenses, getCCDueDate } from "./context/ExpensesContext";
import { useRouter } from "expo-router";
import MonthDrawer from "./MonthDrawer";

// -- Utilities --
type Expense = {
  id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
};
type Income = {
  id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
};
function getCategoryEmoji(category: string): string {
  switch (category) {
    case "Food": return "🍔";
    case "Fuel": return "⛽";
    case "Rent": return "🏠";
    case "Spent Using Credit Card":
    case "CC Bill":
    case "Debt": return "💳";
    default: return "💸";
  }
}
function getCategoryTotals(items: Expense[]): Record<string, number> {
  const totals: Record<string, number> = {};
  items.forEach((item) => {
    if (!totals[item.category]) totals[item.category] = 0;
    totals[item.category] += item.amount;
  });
  return totals;
}
function getAllMonths(startYear = 2023, startMonth = 0) {
  const now = new Date();
  const monthsList: { label: string; value: string }[] = [];
  let y = startYear, m = startMonth;
  while (y < now.getFullYear() || (y === now.getFullYear() && m <= now.getMonth())) {
    const dt = new Date(y, m, 1);
    const label = dt.toLocaleString("default", { month: "long", year: "numeric" });
    const value = `${y}-${m}`;
    monthsList.push({ label, value });
    m++;
    if (m > 11) { m = 0; y++; }
  }
  monthsList.reverse();
  return monthsList;
}
function isMonthMatch(dateStr: string, ym: string): boolean {
  if (!dateStr) return false;
  const dt = new Date(dateStr);
  const [year, month] = ym.split('-').map(Number);
  return dt.getFullYear() === year && dt.getMonth() === month;
}

export default function HomeScreen() {
  const router = useRouter();
  const { expenses, incomes, deleteExpense, deleteIncome } = useExpenses();
  const [drawerVisible, setDrawerVisible] = useState(false);

  // -- Month state --
  const months = getAllMonths(2023, 0);
  const [monthSelected, setMonthSelected] = useState(months[0]?.value || "");
  const selectedLabel = months.find(m => m.value === monthSelected)?.label || "-";

  const debtCategories = ["Spent Using Credit Card", "CC Bill", "Debt"];

  // -- Filtered for month --
  const sanitizedExpenses = expenses.filter(
    e => e && typeof e.id === "string" && typeof e.amount === "number" && typeof e.category === "string" && typeof e.date === "string"
  );
  const sanitizedIncomes = incomes.filter(
    i => i && typeof i.id === "string" && typeof i.amount === "number" && typeof i.category === "string" && typeof i.date === "string"
  );
  const filteredExpenses = sanitizedExpenses.filter(e => isMonthMatch(e.date, monthSelected));
  const filteredIncomes  = sanitizedIncomes.filter(i => isMonthMatch(i.date, monthSelected));

  // -- Calculations for summary/cards --
  const totalExpense = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalIncome  = filteredIncomes.reduce((sum, inc) => sum + inc.amount, 0);
  const netSavings   = totalIncome - totalExpense;
  const expenseCategoryTotals = getCategoryTotals(filteredExpenses);
  const creditCardSpending = filteredExpenses
    .filter(e => debtCategories.includes(e.category))
    .reduce((sum, e) => sum + e.amount, 0);

  // -- CC Bill Due Date logic (NEW) --
  const [ccDueDate, setCcDueDate] = useState<Date | null>(null);
  const [ccDueStatus, setCcDueStatus] = useState("");

  useEffect(() => {
    getCCDueDate().then(dateStr => {
      if (dateStr) {
        const due = new Date(dateStr);
        setCcDueDate(due);
        // Calculate days left/overdue
        const today = new Date();
        today.setHours(0,0,0,0);
        due.setHours(0,0,0,0);
        const diff = Math.ceil((due.getTime() - today.getTime()) / (1000*60*60*24));
        if (diff > 0) setCcDueStatus(`${diff} day${diff === 1 ? '' : 's'} left`);
        else if (diff === 0) setCcDueStatus("Due today");
        else setCcDueStatus(`Overdue by ${-diff} day${diff === -1 ? '' : 's'}`);
      } else {
        setCcDueDate(null);
        setCcDueStatus("");
      }
    });
  }, [monthSelected, expenses]); // refresh when month/data changes

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* Header with bg */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => setDrawerVisible(true)} accessibilityLabel="Open menu" hitSlop={12}>
          <MaterialIcons name="menu" size={30} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Expense Calculator</Text>
        <View style={{ width: 30 }} />
      </View>
      <MonthDrawer visible={drawerVisible} onClose={() => setDrawerVisible(false)} router={router} />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* -- MONTH PICKER at top -- */}
        <View style={styles.monthPickerRow}>
          <Text style={styles.monthPickerLabel}>Month:</Text>
          <View style={styles.monthPickerDropdown}>
            <Picker
              selectedValue={monthSelected}
              onValueChange={setMonthSelected}
              style={styles.monthPicker}
              dropdownIconColor="#0085ff"
            >
              {months.map(m => (
                <Picker.Item key={m.value} label={m.label} value={m.value} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Summary cards */}
        <View style={styles.summaryStack}>
          <View style={[styles.summaryCard, { backgroundColor: '#e8f1fc' }]}>
            <Text style={styles.cardLabel}>Total Income</Text>
            <Text style={styles.cardValue}>₹{totalIncome.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#fde9ea' }]}>
            <Text style={styles.cardLabel}>Total Expenses</Text>
            <Text style={styles.cardValue}>₹{totalExpense.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#eafde9' }]}>
            <Text style={styles.cardLabel}>Net Savings</Text>
            <Text style={styles.cardValue}>₹{netSavings.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#FFE4B5', position: 'relative' }]}>
            <Text style={styles.cardLabel}>Credit Card Spendings</Text>
            <Text style={styles.cardValue}>₹{creditCardSpending.toFixed(2)}</Text>
            {ccDueDate && (
              <View style={styles.ccDueBox}>
                <MaterialIcons
                  name="event-available"
                  size={15}
                  color={ccDueStatus.startsWith("Overdue") ? "#e53935" : "#219150"}
                  style={{ marginRight: 4 }}
                />
                <Text
                  style={[
                    styles.ccDueDateAux,
                    ccDueStatus.startsWith("Overdue") ? { color: "#e53935" } : { color: "#219150" }
                  ]}
                >
                  {ccDueStatus
                    ? ccDueStatus
                    : `Due: ${ccDueDate.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}`}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.addRow}>
          <Button title="Add Expense" color="#0085ff" onPress={() => router.push('/AddExpense')} />
          <View style={{ width: 16 }} />
          <Button title="Add Income" color="#34b233" onPress={() => router.push('/AddIncome')} />
        </View>

        {/* Recent Expenses */}
        <Text style={styles.sectionHeader}>Recent Expenses</Text>
        {filteredExpenses.length === 0 ? (
          <View style={{ alignItems: 'center', marginVertical: 16 }}>
            <Text style={{ fontSize: 32, marginBottom: 4 }}>🧾</Text>
            <Text style={{ color: "#aaa", fontSize: 16, textAlign: "center" }}>
              No expenses for this month!
            </Text>
          </View>
        ) : (
          filteredExpenses.slice(0, 10).map(item => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemLeft}>
                <Text style={styles.categoryText} numberOfLines={1} ellipsizeMode="tail">
                  {getCategoryEmoji(item.category)} {item.category}
                </Text>
              </View>
              <Text style={styles.expenseAmount}>₹{item.amount.toFixed(2)}</Text>
              <View style={styles.iconActions}>
                <TouchableOpacity onPress={() =>
                  router.push({ pathname: "/EditExpense", params: { id: item.id } })}
                  hitSlop={10}
                  accessibilityLabel={`Edit expense for ${item.category}`}
                >
                  <MaterialIcons name="edit" size={22} color="#0085ff" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() =>
                  Alert.alert(
                    "Delete Expense",
                    "Are you sure you want to delete this expense?",
                    [
                      { text: "Cancel", style: "cancel" },
                      { text: "Delete", style: "destructive", onPress: () => deleteExpense(item.id) }
                    ]
                  )}
                  hitSlop={10}
                  accessibilityLabel={`Delete expense for ${item.category}`}
                >
                  <MaterialIcons name="delete" size={22} color="#e53935" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* Recent Incomes */}
        <Text style={styles.sectionHeader}>Recent Incomes</Text>
        {filteredIncomes.length === 0 ? (
          <View style={{ alignItems: 'center', marginVertical: 16 }}>
            <Text style={{ fontSize: 32, marginBottom: 4 }}>🧾</Text>
            <Text style={{ color: "#aaa", fontSize: 16, textAlign: "center" }}>
              No income for this month!
            </Text>
          </View>
        ) : (
          filteredIncomes.slice(0, 10).map(item => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemLeft}>
                <Text style={styles.categoryText} numberOfLines={1} ellipsizeMode="tail">
                  {getCategoryEmoji(item.category)} {item.category}
                </Text>
              </View>
              <Text style={styles.incomeAmount}>₹{item.amount.toFixed(2)}</Text>
              <View style={styles.iconActions}>
                <TouchableOpacity onPress={() =>
                  router.push({ pathname: "/EditIncome", params: { id: item.id } })}
                  hitSlop={10}
                  accessibilityLabel={`Edit income for ${item.category}`}
                >
                  <MaterialIcons name="edit" size={22} color="#0085ff" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() =>
                  Alert.alert(
                    "Delete Income",
                    "Are you sure you want to delete this income?",
                    [
                      { text: "Cancel", style: "cancel" },
                      { text: "Delete", style: "destructive", onPress: () => deleteIncome(item.id) }
                    ]
                  )}
                  hitSlop={10}
                  accessibilityLabel={`Delete income for ${item.category}`}
                >
                  <MaterialIcons name="delete" size={22} color="#e53935" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* Expense by category */}
        <Text style={styles.sectionHeader}>Expenses by Category</Text>
        {Object.keys(expenseCategoryTotals).length === 0 ? (
          <View style={{ alignItems: 'center', marginVertical: 12 }}>
            <Text style={{ fontSize: 28 }}>📊</Text>
            <Text style={{ color: "#aaa", fontSize: 16 }}>
              No category data yet.
            </Text>
          </View>
        ) : (
          Object.entries(expenseCategoryTotals).map(([cat, amt]) => (
            <View key={cat}
              style={[
                styles.itemCard,
                debtCategories.includes(cat) && { backgroundColor: "#ffe5e5" }
              ]}>
              <View style={styles.itemLeft}>
                <Text style={styles.categoryText} numberOfLines={1} ellipsizeMode="tail">
                  {getCategoryEmoji(cat)} {cat}
                </Text>
              </View>
              <Text style={{
                color: debtCategories.includes(cat) ? "#e53935" : "#222",
                fontWeight: "bold",
                fontSize: 17,
                marginRight: 10
              }}>₹{amt.toFixed(2)}</Text>
            </View>
          ))
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === "ios" ? 56 : 34,
    paddingBottom: 18,
    backgroundColor: '#0B478B',
    elevation: 3,
    borderBottomWidth: 0,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center'
  },
  scroll: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    width: "100%",
  },
  monthPickerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    width: "100%",
    justifyContent: "flex-start",
    paddingHorizontal: 6,
  },
  monthPickerLabel: {
    fontSize: 15,
    color: "#0B478B",
    fontWeight: "700",
    marginRight: 9,
  },
  monthPickerDropdown: {
    flex: 1,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#dde7ef",
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  monthPicker: {
    height: 53,
    color: "#0085ff",
    width: "100%",
  },
  summaryStack: { width: "100%", marginBottom: 22, },
  summaryCard: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 2 }
  },
  ccDueBox: {
    marginTop: 8,
    backgroundColor: "#fff8ed",
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#ffe4b0",
    minHeight: 28,
  },
  ccDueDateAux: {
    fontWeight: "600",
    fontSize: 15,
    marginLeft: 3,
    alignSelf: "center"
  },
  cardLabel: { fontSize: 14, color: "#333" },
  cardValue: { fontSize: 20, fontWeight: 'bold', marginTop: 6, color: "#111" },
  addRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    marginBottom: 20,
  },
  sectionHeader: {
    alignSelf: 'flex-start',
    color: '#444',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
    width: '100%',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    marginBottom: 8,
    paddingVertical: 12,
    paddingHorizontal: 10,
    width: "100%",
    minHeight: 54,
    elevation: 1,
  },
  itemLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
    marginRight: 7
  },
  categoryText: {
    fontWeight: '600',
    color: '#0085ff',
    fontSize: 15,
    flex: 1,
    marginRight: 6,
    maxWidth: 130,
  },
  iconActions: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 4,
    gap: 2
  },
  expenseAmount: { fontWeight: 'bold', color: '#e53935', fontSize: 16, marginRight: 10 },
  incomeAmount: { fontWeight: 'bold', color: '#34b233', fontSize: 16, marginRight: 10 },
});
