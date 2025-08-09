import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useExpenses } from "./context/ExpensesContext";

const incomeCategories = [
  "Salary", "Commissions", "Business1", "Business2", "Other"
];

export default function EditIncome() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { incomes, updateIncome } = useExpenses();
  const income = incomes.find(i => i.id === id);

  if (!income) {
    return <View style={styles.container}><Text>Income not found.</Text></View>;
  }

  const [amount, setAmount] = useState(income.amount.toString());
  const [category, setCategory] = useState(income.category);
  const [description, setDescription] = useState(income.description ?? "");

  const handleUpdate = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Invalid amount", "Please enter a valid income amount.");
      return;
    }
    updateIncome(income.id, {
      amount: Number(amount),
      category,
      description,
    });
    Alert.alert("Income updated!");
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Edit Income</Text>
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
      <Button title="Update" color="#0085ff" onPress={handleUpdate} />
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
