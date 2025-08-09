import { Picker } from "@react-native-picker/picker";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { useExpenses } from "./context/ExpensesContext";

const incomeCategories = [
  "Salary", "Commissions", "Business1", "Business2", "Other"
];

export default function AddIncome() {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(incomeCategories[0]);
  const [description, setDescription] = useState("");
  const { addIncome } = useExpenses();

  const handleAdd = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Invalid amount", "Please enter a valid income amount.");
      return;
    }
    addIncome({ amount: Number(amount), category, description });
    Alert.alert("Income Added!", `₹${amount} in ${category}`);
    setAmount("");
    setCategory(incomeCategories[0]);
    setDescription("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add Income</Text>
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
          onValueChange={setCategory}
          style={styles.picker}
          dropdownIconColor="#0085ff"
        >
          {incomeCategories.map((cat) => (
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
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 20 },
  header: { fontSize: 24, fontWeight: "700", color: "#0085ff", marginBottom: 24 },
  input: { width: "100%", borderWidth: 1, borderColor: "#aaa", marginBottom: 16, borderRadius: 8, padding: 10, backgroundColor: "#f5f8fa" },
  label: { alignSelf: "flex-start", marginBottom: 4, fontWeight: "500", color: "#333" },
  pickerWrapper: { width: "100%", borderWidth: 1, borderColor: "#aaa", borderRadius: 8, marginBottom: 16, backgroundColor: "#f5f8fa", overflow: "hidden" },
  picker: { width: "100%", height: 48 }
});
