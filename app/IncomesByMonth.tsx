import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Button,
  Alert,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { useExpenses } from "./context/ExpensesContext";

// --------- Types ---------
type Income = {
  id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
};

// --------- Utilities ---------
function getCategoryEmoji(category: string): string {
  switch (category) {
    case "Salary":      return "💰";
    case "Commissions": return "💼";
    case "Business1":
    case "Business2":   return "🏢";
    case "Other":       return "💲";
    default:            return "💵";
  }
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
  const [year, month] = ym.split("-").map(Number);
  return dt.getFullYear() === year && dt.getMonth() === month;
}
function toFirstDayOfMonth(ym: string): string {
  const [year, month] = ym.split("-").map(Number);
  return new Date(year, month, 1).toISOString();
}

// --------- Component ---------
export default function IncomesByMonth() {
  const router = useRouter();
  const { incomes, deleteIncome } = useExpenses();
  const params = useLocalSearchParams<{ month?: string }>();

  const months = getAllMonths(2023, 0); // set start as needed!
  const defaultMonth =
    params.month && months.some(m => m.value === params.month)
      ? params.month
      : months[0]?.value;
  const [monthSelected, setMonthSelected] = useState(defaultMonth);

  const incomesForMonth = incomes.filter(i => isMonthMatch(i.date, monthSelected));
  const selectedLabel = months.find(m => m.value === monthSelected)?.label || "-";

  // Defensive data filter
  const sanitizedIncomes = incomesForMonth.filter(
    i =>
      i &&
      typeof i.id === "string" &&
      typeof i.amount === "number" &&
      typeof i.category === "string" &&
      typeof i.date === "string"
  );

  const addIncomeButton = (
    <Button
      title={`Add Income for ${selectedLabel}`}
      color="#34b233"
      onPress={() =>
        router.push({
          pathname: "/AddIncome",
          params: { date: toFirstDayOfMonth(monthSelected) },
        })
      }
      accessibilityLabel={`Add Income for ${selectedLabel}`}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialIcons name="arrow-back" size={28} color="#0B478B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Income for {selectedLabel}</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Month Picker */}
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={monthSelected}
          onValueChange={setMonthSelected}
          style={styles.picker}
          dropdownIconColor="#34b233"
          accessibilityLabel="Select Month"
        >
          {months.map(m => (
            <Picker.Item key={m.value} label={m.label} value={m.value} />
          ))}
        </Picker>
      </View>

      {/* Income List OR Prompt */}
      <ScrollView
        contentContainerStyle={styles.scrollList}
        keyboardShouldPersistTaps="handled"
      >
        {sanitizedIncomes.length === 0 ? (
          <>
            <Text style={styles.emptyText}>No income for {selectedLabel}.</Text>
            <Text style={styles.promptText}>
              Would you like to add data for {selectedLabel}?
            </Text>
            <View style={{ marginTop: 10 }}>{addIncomeButton}</View>
          </>
        ) : (
          sanitizedIncomes.map(i => (
            <View style={styles.listItem} key={i.id}>
              <Text
                style={styles.categoryText}
                numberOfLines={1}
                ellipsizeMode="tail"
                accessibilityLabel={`Category ${i.category}`}
              >
                {getCategoryEmoji(i.category)} {i.category}
              </Text>
              <Text
                style={styles.amount}
                accessibilityLabel={`Amount ₹${i.amount}`}
              >
                ₹{i.amount.toFixed(2)}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({ pathname: "/EditIncome", params: { id: i.id } })
                }
                accessibilityLabel={`Edit income for ${i.category}`}
                hitSlop={10}
              >
                <MaterialIcons name="edit" size={22} color="#0085ff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    "Delete Income",
                    "Are you sure you want to delete this income?",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => deleteIncome(i.id)
                      }
                    ]
                  )
                }
                accessibilityLabel={`Delete income for ${i.category}`}
                hitSlop={10}
              >
                <MaterialIcons name="delete" size={22} color="#e53935" />
              </TouchableOpacity>
            </View>
          ))
        )}
        {/* Only show Add button at the bottom if there are *some* incomes */}
        {sanitizedIncomes.length > 0 && (
          <>
            <View style={{ height: 20 }} />
            {addIncomeButton}
            <View style={{ height: 14 }} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f1f7fb" },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 54 : 30,
    paddingBottom: 13,
    backgroundColor: "#eafde9",
    borderBottomColor: "#dde7ef",
    borderBottomWidth: Platform.OS === "ios" ? 0.5 : 0,
  },
  headerTitle: {
    flex: 1,
    color: "#219150",
    fontWeight: "700",
    fontSize: 17,
    textAlign: "center",
  },
  pickerWrapper: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#34b233",
    marginHorizontal: 20,
    marginVertical: 10,
    overflow: "hidden",
  },
  picker: {
    height: 53,
    color: "#34b233",
    width: "100%",
  },
  scrollList: {
    paddingBottom: 16,
    paddingHorizontal: 14,
    flexGrow: 1,
  },
  listItem: {
    backgroundColor: "#fff",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 9,
    paddingVertical: 13,
    paddingHorizontal: 13,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 1 },
  },
  categoryText: {
    flex: 1,
    fontWeight: "600",
    color: "#34b233",
    fontSize: 15,
    marginRight: 10,
    maxWidth: 130,
  },
  amount: {
    color: "#219150",
    fontWeight: "bold",
    fontSize: 16,
    marginRight: 10,
  },
  emptyText: {
    color: "#aaa",
    fontSize: 16,
    alignSelf: "center",
    marginTop: 38,
    marginBottom: 6,
  },
  promptText: {
    color: "#0070c9",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 4,
    fontWeight: "500",
  },
});
