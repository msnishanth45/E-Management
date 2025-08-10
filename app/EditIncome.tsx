import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useExpenses } from "./context/ExpensesContext";

const incomeCategories = [
  "Salary", "Commissions", "Business1", "Business2", "Other"
];

export default function EditIncome() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { incomes, updateIncome } = useExpenses();

  const income = typeof id === "string" ? incomes.find(i => i.id === id) : undefined;

  if (!income) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Income not found.</Text>
      </View>
    );
  }

  const [amount, setAmount] = useState(income.amount.toString());
  const [category, setCategory] = useState(income.category);
  const [description, setDescription] = useState(income.description ?? "");
  const [date, setDate] = useState(income.date ? new Date(income.date) : new Date());
  const [showPicker, setShowPicker] = useState(false);

  const isValidAmount = (val: string) =>
    !!val && val.length < 16 && !isNaN(Number(val)) && Number(val) > 0;

  function handleUpdate() {
    if (!isValidAmount(amount)) {
      Alert.alert("Invalid amount", "Please enter a valid income amount.");
      return;
    }
    const descSanitized = description.trim().slice(0, 128);
    updateIncome(income.id, {
      amount: Number(amount),
      category: category.trim(),
      description: descSanitized,
      date: date.toISOString()
    });
    Alert.alert("Income updated!");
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
            <Text style={styles.header}>Edit Income</Text>
            <TextInput
              style={styles.input}
              placeholder="Amount"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              placeholderTextColor="#999"
              maxLength={16}
              accessibilityLabel="Income Amount"
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={category}
                onValueChange={setCategory}
                style={styles.picker}
                dropdownIconColor="#34b233"
                accessibilityLabel="Income Category"
              >
                {incomeCategories.map(cat => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Date</Text>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowPicker(true)}
              accessibilityLabel="Edit Income Date"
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
              accessibilityLabel="Income Description"
            />
            <Button
              title="Update"
              color="#34b233"
              onPress={handleUpdate}
              accessibilityLabel="Update Income"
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
