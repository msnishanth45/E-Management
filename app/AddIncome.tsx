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
  TouchableOpacity
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useExpenses } from "./context/ExpensesContext";
import { useLocalSearchParams } from "expo-router";

// --- Income Categories ---
const incomeCategories = [
  "Salary", "Commissions", "Business1", "Business2", "Other"
];

export default function AddIncome() {
  // Enable passing a date param for backdated entry (see IncomesByMonth).
  const params = useLocalSearchParams<{ date?: string }>();
  const startingDate = params.date ? new Date(String(params.date)) : new Date();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(incomeCategories[0]);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState<Date>(startingDate);
  const [showPicker, setShowPicker] = useState(false);

  const { addIncome } = useExpenses();

  // Validation
  const isValidAmount = (val: string) =>
    !!val && val.length < 16 && !isNaN(Number(val)) && Number(val) > 0;

  function handleAdd() {
    if (!isValidAmount(amount)) {
      Alert.alert("Invalid amount", "Please enter a valid, positive income amount.");
      return;
    }
    const descSanitized = description.trim().slice(0, 128);
    addIncome({
      amount: Number(amount),
      category: category.trim(),
      description: descSanitized,
      date: date.toISOString(),
    });
    Alert.alert("Income Added!", `₹${amount} in ${category} (${date.toLocaleDateString()})`);
    setAmount("");
    setCategory(incomeCategories[0]);
    setDescription("");
    setDate(new Date());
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
            <Text style={styles.header}>Add Income</Text>

            <TextInput
              style={styles.input}
              placeholder="Amount"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              placeholderTextColor="#999"
              maxLength={16}
              returnKeyType="next"
              accessibilityLabel="Income Amount"
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={category}
                onValueChange={(v) => setCategory(v)}
                style={styles.picker}
                dropdownIconColor="#34b233"
                accessibilityLabel="Income Category"
              >
                {incomeCategories.map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Date</Text>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowPicker(true)}
              accessibilityLabel="Select Income Date"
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
              accessibilityLabel="Income Description"
            />

            <Button title="Add" color="#34b233" onPress={handleAdd} accessibilityLabel="Add Income" />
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
    paddingBottom: 70, // keeps date field visible with keyboard
    backgroundColor: "#f1f7fb",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    elevation: 4,
    shadowColor: "#34b233",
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
    color: "#34b233",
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
