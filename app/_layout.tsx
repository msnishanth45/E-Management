import { Slot } from "expo-router";
import { ExpensesProvider } from "./context/ExpensesContext";

export default function RootLayout() {
  return (
    <ExpensesProvider>
      <Slot />
    </ExpensesProvider>
  );
}
