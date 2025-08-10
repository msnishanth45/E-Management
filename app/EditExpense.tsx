import React, { useState } from "react";
import {
  View, Text, TextInput, Button, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, ScrollView, TouchableWithoutFeedback,
  Keyboard, TouchableOpacity,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useExpenses, setCCDueDate } from "./context/ExpensesContext";

const expenseCategories = [
  "Fuel", "Entertainment", "Food", "Rent", "EB Bill", "Recharge", "Wifi/TV Recharge",
  "Gas Bill", "Vehicle Maintainence", "CC Bill", "Spent Using Credit Card", "Health Insurance",
  "Life Insurance", "Mutual Funds", "Stocks Investment", "Trip Expenses",
  "Pet", "OTT Recharge", "Online Purchases", "Debt"
];

export default function EditExpense() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { expenses, updateExpense } = useExpenses();

  // 1️⃣ Find and guard the expense -- NO code before this uses expense!
  const expense = typeof id === "string" ? expenses.find(e => e.id === id) : undefined;
  if (!expense) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Expense not found.</Text>
      </View>
    );
  }
  // 2️⃣ Everything below here is safe to use expense!

  const [amount, setAmount] = useState(expense.amount.toString());
  const [category, setCategory] = useState(expense.category);
  const [description, setDescription] = useState(expense.description ?? "");
  const [date, setDate] = useState(expense.date ? new Date(expense.date) : new Date());
  const [showPicker, setShowPicker] = useState(false);

  // --------- CC Due Date edit support ---------
  const [ccDueDate, setCCDueDateLocal] = useState<Date | null>(
    expense.category === "CC Bill" ? new Date() : null
  );
  const [showCCDPicker, setShowCCDPicker] = useState(false);

  const isValidAmount = (val: string) =>
    !!val && val.length < 16 && !isNaN(Number(val)) && Number(val) > 0;

  // -------------------- Update Handler --------------------
  async function handleUpdate() {
    if (!isValidAmount(amount)) {
      Alert.alert("Invalid amount", "Please enter a valid expense amount.");
      return;
    }
    // If editing a CC Bill, require a due date
    if (category === "CC Bill" && !ccDueDate) {
      Alert.alert("Missing Due Date", "Please pick your CC Bill due date.");
      return;
    }
    // If editing to a CC Bill, store the due date persistently
    if (category === "CC Bill" && ccDueDate) {
      await setCCDueDate(ccDueDate.toISOString());
    }

    const descSanitized = description.trim().slice(0, 128);
    updateExpense(expense.id, {
      amount: Number(amount),
      category: category.trim(),
      description: descSanitized,
      date: date.toISOString(),
    });
    Alert.alert("Expense updated!");
    router.back();
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: "#f1f7fb" }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="always">
          <View style={styles.card}>
            <Text style={styles.header}>Edit Expense</Text>
            <TextInput
              style={styles.input}
              placeholder="Amount"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              placeholderTextColor="#999"
              maxLength={16}
              accessibilityLabel="Expense Amount"
            />
            <Text style={styles.label}>Category</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={category}
                onValueChange={value => {
                  setCategory(value);
                  if (value !== "CC Bill") setCCDueDateLocal(null);
                }}
                style={styles.picker}
                dropdownIconColor="#0085ff"
                accessibilityLabel="Expense Category"
              >
                {expenseCategories.map(cat => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>
            <Text style={styles.label}>Date</Text>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowPicker(true)}
              accessibilityLabel="Edit Expense Date"
              activeOpacity={0.8}
            >
              <Text style={{ color: "#333", fontSize: 16 }}>
                {date.toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </Text>
            </TouchableOpacity>
            {showPicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onChange={(_: unknown, selectedDate?: Date) => {
                  setShowPicker(false);
                  if (selectedDate) setDate(selectedDate);
                }}
                maximumDate={new Date()}
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Description (optional)"
              value={description}
              onChangeText={setDescription}
              maxLength={128}
              placeholderTextColor="#999"
              accessibilityLabel="Expense Description"
            />

            {/* ----------- CC Bill Due Date Picker (conditional) ----------- */}
            {category === "CC Bill" && (
              <>
                <Text style={styles.label}>CC Bill Due Date</Text>
                <TouchableOpacity
                  style={styles.dateInput}
                  onPress={() => setShowCCDPicker(true)}
                  accessibilityLabel="Pick CC Bill Due Date"
                  activeOpacity={0.8}
                >
                  <Text style={{ color: "#333", fontSize: 16 }}>
                    {ccDueDate
                      ? ccDueDate.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
                      : "Select a due date"}
                  </Text>
                </TouchableOpacity>
                {showCCDPicker && (
                  <DateTimePicker
                    value={ccDueDate || new Date()}
                    mode="date"
                    display="default"
                    onChange={(_: unknown, selectedDate?: Date) => {
                      setShowCCDPicker(false);
                      if (selectedDate) setCCDueDateLocal(selectedDate);
                    }}
                    minimumDate={new Date()}
                  />
                )}
              </>
            )}

            <Button
              title="Update"
              color="#0085ff"
              onPress={handleUpdate}
              accessibilityLabel="Update Expense"
            />
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingBottom: 70,
    backgroundColor: "#f1f7fb"
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    elevation: 4,
    shadowColor: "#0085ff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 6,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0085ff",
    marginBottom: 28,
    alignSelf: "center"
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#dde7ef",
    marginBottom: 18,
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#f7faff",
    fontSize: 16,
    color: "#111"
  },
  label: {
    alignSelf: "flex-start",
    marginBottom: 6,
    fontWeight: "600",
    color: "#0070c9",
    fontSize: 15
  },
  pickerWrapper: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#dde7ef",
    borderRadius: 10,
    marginBottom: 18,
    backgroundColor: "#f7faff",
    overflow: "hidden"
  },
  picker: {
    width: "100%",
    height: 48,
    color: "#111"
  },
  dateInput: {
    width: "100%",
    marginBottom: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#dde7ef",
    backgroundColor: "#f7faff",
    padding: 13,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  errorText: {
    color: "#e53935",
    fontSize: 18,
    marginTop: 40
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f7fb",
    paddingHorizontal: 20
  }
});
