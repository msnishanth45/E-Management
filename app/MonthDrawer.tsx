import React from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

type Props = {
  visible: boolean;
  onClose: () => void;
  router: any;
};

export default function MonthDrawer({ visible, onClose, router }: Props) {
  // Defensive navigation: always closes drawer first, delays navigation for modal animation.
  function handleNav(path: string) {
    onClose();
    setTimeout(() => router.push(path), 200); // 200ms is safe for transition
  }

  return (
    <Modal
      animationType="slide"
      visible={visible}
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.drawer} accessible accessibilityRole="menu">
          <View style={styles.header}>
            <Text style={styles.title}>Menu</Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityLabel="Close menu"
            >
              <MaterialIcons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => handleNav("/ExpensesByMonth")}
            hitSlop={{ top: 14, bottom: 14, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="See Expenses by Month"
          >
            <MaterialIcons name="trending-down" size={24} color="#fff" />
            <Text style={styles.menuLabel}>Expenses</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => handleNav("/IncomesByMonth")}
            hitSlop={{ top: 14, bottom: 14, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="See Income by Month"
          >
            <MaterialIcons name="trending-up" size={24} color="#fff" />
            <Text style={styles.menuLabel}>Income</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const DRAWER_WIDTH = 270;
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#1d1e24bb",
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  drawer: {
    width: DRAWER_WIDTH,
    backgroundColor: "#0B478B",
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 64 : 40,
    paddingHorizontal: 14,
    paddingBottom: 20,
    elevation: 14,
    minHeight: 340,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    justifyContent: "space-between"
  },
  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    letterSpacing: 0.5
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: 9,
    marginBottom: 10,
    backgroundColor: "#2066bf"
  },
  menuLabel: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 12
  }
});
