import { Picker } from "@react-native-picker/picker";
import React, { useState } from "react";
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useExpenses, setCCDueDate } from "./context/ExpensesContext";
import { useLocalSearchParams } from "expo-router";

// ---- Expense Categories ----
const expenseCategories = [
  "Fuel", "Entertainment", "Food", "Rent", "EB Bill", "Recharge", "Wifi/TV Recharge",
  "Gas Bill", "Vehicle Maintainence", "CC Bill", "Spent Using Credit Card", "Health Insurance",
  "Life Insurance", "Mutual Funds", "Stocks Investment", "Trip Expenses",
  "Pet", "OTT Recharge", "Online Purchases", "Debt"
];

export default function AddExpense() {
  // If navigated via ExpensesByMonth etc, param 'date' can be used to default calendar.
  const params = useLocalSearchParams<{ date?: string }>();
  const startingDate = params.date ? new Date(String(params.date)) : new Date();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(expenseCategories[0]);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState<Date>(startingDate);
  const [showPicker, setShowPicker] = useState(false);
  const { addExpense } = useExpenses();
  // ------- CC Bill Due Date State -------
  const [ccDueDate, setCCDueDateLocal] = useState<Date | null>(null);
  const [showCCDPicker, setShowCCDPicker] = useState(false);

  // Ensures amount is positive and not too long.
  const isValidAmount = (val: string) =>
    !!val && val.length < 16 && !isNaN(Number(val)) && Number(val) > 0;

  // ------- Add Logic -------
  async function handleAdd() {
    if (!isValidAmount(amount)) {
      Alert.alert("Invalid amount", "Please enter a valid, positive expense amount.");
      return;
    }
    // CC Bill: require due date
    if (category === "CC Bill" && !ccDueDate) {
      Alert.alert("Missing Due Date", "Please pick your CC Bill due date.");
      return;
    }

    // Save CC Bill due date *if* this is a CC Bill expense (persists for dashboard)
    if (category === "CC Bill" && ccDueDate) {
      await setCCDueDate(ccDueDate.toISOString());
    }

    // Final sanitize: remove extra spaces
    const descSanitized = description.trim().slice(0, 128);
    addExpense({
      amount: Number(amount),
      category: category.trim(),
      description: descSanitized,
      date: date.toISOString(),
    });

    Alert.alert("Expense Added!", `₹${amount} on ${category} (${date.toLocaleDateString()})`);
    setAmount("");
    setCategory(expenseCategories[0]);
    setDescription("");
    setDate(new Date());
    setCCDueDateLocal(null);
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
            <Text style={styles.header}>Add Expense</Text>
            <TextInput
              style={styles.input}
              placeholder="Amount"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              placeholderTextColor="#999"
              maxLength={16}
              returnKeyType="next"
              accessibilityLabel="Expense Amount"
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={category}
                onValueChange={v => setCategory(v)}
                style={styles.picker}
                dropdownIconColor="#0085ff"
                accessibilityLabel="Expense Category"
              >
                {expenseCategories.map(cat => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>

            {/* --- Date Picker Field --- */}
            <Text style={styles.label}>Date</Text>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowPicker(true)}
              accessibilityLabel="Select Expense Date"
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
                onChange={(_, selectedDate) => {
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
              returnKeyType="done"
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

            <Button title="Add" color="#0085ff" onPress={handleAdd} accessibilityLabel="Add Expense" />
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
    backgroundColor: "#f1f7fb",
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
    alignSelf: "center",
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
    color: "#111",
  },
  label: {
    alignSelf: "flex-start",
    marginBottom: 6,
    fontWeight: "600",
    color: "#0070c9",
    fontSize: 15,
  },
  pickerWrapper: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#dde7ef",
    borderRadius: 10,
    marginBottom: 18,
    backgroundColor: "#f7faff",
    overflow: "hidden",
  },
  picker: {
    width: "100%",
    height: 48,
    color: "#111",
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
});
