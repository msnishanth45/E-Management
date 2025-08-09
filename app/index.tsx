import { useRouter } from "expo-router";
import React from "react";
import { Button, FlatList, StyleSheet, Text, TouchableOpacity, View, ScrollView } from "react-native";
import { useExpenses } from "./context/ExpensesContext";

<View style={styles.headerRow}>
  {/* You can swap out Text for an Icon from react-native-vector-icons or similar for a menu */}
  <Text style={styles.menuIcon}>☰</Text>
  <Text style={styles.headerTitle}>Expense Calculator</Text>
  <View style={{ width: 24 }} /> {/* Placeholder for right-align balance */}
</View>


// Category grouping utility
function getCategoryTotals(items) {
  const totals = {};
  items.forEach(item => {
    if (!totals[item.category]) totals[item.category] = 0;
    totals[item.category] += item.amount;
  });
  return totals;
}

export default function HomeScreen() {
  const router = useRouter();
  const { expenses, incomes, deleteExpense, deleteIncome } = useExpenses();

  const totalExpense = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalIncome = incomes.reduce((sum, inc) => sum + inc.amount, 0);
  const netSavings = totalIncome - totalExpense;

  const expenseCategoryTotals = getCategoryTotals(expenses);
  const debtCategories = ["Spent Using Credit Card", "CC Bill", "Debt"];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Expense Summary</Text>
      <Text style={styles.subtitle}>Total Income: ₹{totalIncome.toFixed(2)}</Text>
      <Text style={styles.subtitle}>Total Expenses: ₹{totalExpense.toFixed(2)}</Text>
      <Text style={styles.subtitle}>Net Savings: ₹{netSavings.toFixed(2)}</Text>
      <Button title="Add Expense" color="#0085ff" onPress={() => router.push("/AddExpense")} />
      <Button title="Add Income" color="#0085ff" onPress={() => router.push("/AddIncome")} />

      <Text style={styles.listHeader}>Expenses By Category</Text>
      {Object.keys(expenseCategoryTotals).length === 0 && (
        <Text style={{ color: "#aaa" }}>No category data yet.</Text>
      )}
      {Object.entries(expenseCategoryTotals).map(([cat, amt]) => (
        <View
          key={cat}
          style={[
            styles.expenseItem,
            debtCategories.includes(cat) && { backgroundColor: "#ffe5e5" }
          ]}
        >
          <Text style={{ color: debtCategories.includes(cat) ? "#e53935" : "#222" }}>
            {cat}
          </Text>
          <Text
            style={{
              color: debtCategories.includes(cat) ? "#e53935" : "#222",
              fontWeight: debtCategories.includes(cat) ? "bold" : "normal"
            }}
          >
            ₹{amt.toFixed(2)}
          </Text>
        </View>
      ))}

      {/* Recent Expenses */}
      <Text style={styles.listHeader}>Recent Expenses</Text>
      <FlatList
  data={expenses}
  keyExtractor={item => item.id}
  renderItem={({ item }) => (
    <View style={styles.expenseItem}>
      <Text>{item.category}</Text>
      <Text>₹{item.amount.toFixed(2)}</Text>
      <View style={{ flexDirection: "row" }}>
        <TouchableOpacity onPress={() => router.push({ pathname: "/EditExpense", params: { id: item.id } })}>
          <Text style={{ color: "blue", marginLeft: 12 }}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteExpense(item.id)}>
          <Text style={{ color: "red", marginLeft: 12 }}>Delete</Text>
        </TouchableOpacity>
      </View>
 </View>
        )}
        ListEmptyComponent={
  <View style={{ alignItems: 'center', marginVertical: 24 }}>
    <Text style={{ fontSize: 32, marginBottom: 8 }}>🧾</Text>
    <Text style={{ color: "#aaa", fontSize: 16, textAlign: "center" }}>
      No expenses recorded yet!{'\n'}Tap “Add Expense” to get started.
    </Text>
  </View>
}
/>

      {/* Recent Incomes */}
      <Text style={styles.listHeader}>Recent Incomes</Text>
      <FlatList
  data={incomes}
  keyExtractor={item => item.id}
  renderItem={({ item }) => (
    <View style={styles.expenseItem}>
      <Text>{item.category}</Text>
      <Text>₹{item.amount.toFixed(2)}</Text>
      <View style={{ flexDirection: "row" }}>
        <TouchableOpacity onPress={() => router.push({ pathname: "/EditIncome", params: { id: item.id } })}>
          <Text style={{ color: "blue", marginLeft: 12 }}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteIncome(item.id)}>
          <Text style={{ color: "red", marginLeft: 12 }}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
        )}
        ListEmptyComponent={
  <View style={{ alignItems: 'center', marginVertical: 24 }}>
    <Text style={{ fontSize: 32, marginBottom: 8 }}>🧾</Text>
    <Text style={{ color: "#aaa", fontSize: 16, textAlign: "center" }}>
      No income recorded yet!{'\n'}Tap “Add income” to get started.
    </Text>
  </View>
}
/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 48,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  title: { fontSize: 28, fontWeight: "700", color: "#0085ff", marginBottom: 16 },
  subtitle: { fontSize: 18, color: "#333", marginBottom: 4 },
  listHeader: { fontWeight: "bold", marginTop: 28, marginBottom: 8, color: "#0085ff" },
  expenseItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 8,
    borderBottomWidth: 1,
    borderColor: "#eee",
    paddingVertical: 8,
    paddingHorizontal: 4
  },
  headerRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  marginBottom: 28,
},
menuIcon: { fontSize: 28, width: 28, color: '#0085ff' },
headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#0085ff', flex: 1, textAlign: 'center' },

});
