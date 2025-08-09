import { Picker } from "@react-native-picker/picker";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { useExpenses } from "./context/ExpensesContext";

const expenseCategories = [
  "Fuel", "Entertainment", "Food", "Rent", "EB Bill", "Recharge", "Wifi/TV Recharge",
  "Gas Bill", "Vehicle Maintainence", "CC Bill", "Spent Using Credit Card", "Health Insurance",
  "Life Insurance", "Mutual Funds", "Stocks Investment", "Trip Expenses",
  "Pet", "OTT Recharge", "Online Purchases", "Debt"
];

export default function AddExpense() {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(expenseCategories[0]);
  const [description, setDescription] = useState("");
  const { addExpense } = useExpenses();

  const handleAdd = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Invalid amount", "Please enter a valid expense amount.");
      return;
    }
    addExpense({
      amount: Number(amount),
      category,
      description,
    });
    Alert.alert("Expense Added!", `₹${amount} on ${category}`);
    setAmount("");
    setCategory(expenseCategories[0]);
    setDescription("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add Expense</Text>
      <TextInput
        style={styles.input}
        placeholder="Amount"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />
      <Text style={styles.label}>Category</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={category}
          onValueChange={(itemValue) => setCategory(itemValue)}
          style={styles.picker}
          dropdownIconColor="#0085ff"
        >
          {expenseCategories.map((cat) => (
            <Picker.Item key={cat} label={cat} value={cat} />
          ))}
        </Picker>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Description (optional)"
        value={description}
        onChangeText={setDescription}
      />
      <Button title="Add" color="#0085ff" onPress={handleAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, justifyContent: "center", alignItems: "center",
    backgroundColor: "#fff", paddingHorizontal: 20
  },
  header: {
    fontSize: 24, fontWeight: "700", color: "#0085ff", marginBottom: 24
  },
  input: {
    width: "100%", borderWidth: 1, borderColor: "#aaa",
    marginBottom: 16, borderRadius: 8, padding: 10, backgroundColor: "#f5f8fa"
  },
  label: {
    alignSelf: "flex-start", marginBottom: 4, fontWeight: "500", color: "#333"
  },
  pickerWrapper: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: "#f5f8fa",
    overflow: "hidden",
  },
  picker: {
    width: "100%",
    height: 48,
  }
});
