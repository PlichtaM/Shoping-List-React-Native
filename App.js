import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  ListChecks,
  PieChart,
  Settings,
  History,
  LayoutTemplate,
} from "lucide-react-native";
import axios from "axios";

import ArchiveScreen from "./screens/ArchiveScreen";
import ListScreen from "./screens/ListScreen";
import TemplatesScreen from "./screens/TemplatesScreen";

const Tab = createBottomTabNavigator();
const API_BASE = process.env.EXPO_PUBLIC_API_URL;

function StatsScreen({ items }) {
  const total = items.length;
  const bought = items.filter((i) => i.isBought).length;
  const progress = total > 0 ? Math.round((bought / total) * 100) : 0;

  return (
    <View style={styles.center}>
      <PieChart color="#6366f1" size={64} />
      <Text style={styles.statsTitle}>Postęp zakupów</Text>
      <View style={styles.statsCard}>
        <Text style={styles.statsValue}>{progress}%</Text>
        <Text style={styles.statsLabel}>Produktów w koszyku</Text>
      </View>
      <View style={styles.detailsRow}>
        <Text>Wszystkie: {total}</Text>
        <Text>Kupione: {bought}</Text>
      </View>
    </View>
  );
}

function SettingsScreen({ onClearAll, onClearArchives }) {
  return (
    <View style={styles.center}>
      <Settings color="#64748b" size={64} />
      <Text style={styles.statsTitle}>Zarządzanie danymi</Text>
      
      <TouchableOpacity
        style={[styles.menuItem, { borderColor: "#ef4444", marginTop: 30 }]}
        onPress={onClearAll}
      >
        <Text style={{ color: "#ef4444", fontWeight: "bold", textAlign: "center" }}>
          Wyczyść obecną listę
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.menuItem, { borderColor: "#ef4444" }]}
        onPress={onClearArchives}
      >
        <Text style={{ color: "#ef4444", fontWeight: "bold", textAlign: "center" }}>
          Wyczyść historię archiwum
        </Text>
      </TouchableOpacity>
      <Text style={styles.version}>SmartCart {process.env.EXPO_PUBLIC_VERSION}</Text>
    </View>
  );
}

export default function App() {
  const [items, setItems] = useState([]);

  const archiveCurrentList = async () => {
    try {
      await axios.post(`${API_BASE}/archive`);
      setItems([]);
      alert("Lista została przeniesiona do archiwum!");
    } catch (error) {
      alert("Lista jest pusta lub wystąpił błąd");
    }
  };

  const clearAllItems = async () => {
    try {
      await axios.delete(`${API_BASE}/items-all`);
      setItems([]);
      alert("Lista została wyczyszczona!");
    } catch (error) {
      console.error("Błąd czyszczenia:", error);
    }
  };

  const clearAllArchives = async () => {
    try {
      await axios.delete(`${API_BASE}/archives-all`);
      Alert.alert("Sukces", "Archiwum zostało całkowicie wyczyszczone.");
    } catch (error) {}
  };

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: "#6366f1",
          tabBarInactiveTintColor: "#94a3b8",
          tabBarStyle: { height: 60, paddingBottom: 10 },
        }}
      >
        <Tab.Screen
          name="Lista"
          options={{ tabBarIcon: ({ color }) => <ListChecks color={color} /> }}
        >
          {() => (
            <ListScreen
              items={items}
              setItems={setItems}
              onArchive={archiveCurrentList}
            />
          )}
        </Tab.Screen>

        <Tab.Screen
          name="Szablony"
          component={TemplatesScreen}
          options={{
            tabBarIcon: ({ color }) => <LayoutTemplate color={color} />,
          }}
        />

        <Tab.Screen
          name="Statystyki"
          options={{ tabBarIcon: ({ color }) => <PieChart color={color} /> }}
        >
          {() => <StatsScreen items={items} />}
        </Tab.Screen>

        <Tab.Screen
          name="Archiwum"
          component={ArchiveScreen}
          options={{ tabBarIcon: ({ color }) => <History color={color} /> }}
        />

        <Tab.Screen
          name="Opcje"
          options={{ tabBarIcon: ({ color }) => <Settings color={color} /> }}
        >
           {() => <SettingsScreen onClearAll={clearAllItems} onClearArchives={clearAllArchives} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 20,
  },
  statsTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 20,
    color: "#1e293b",
  },
  statsCard: {
    backgroundColor: "white",
    padding: 30,
    borderRadius: 100,
    width: 180,
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 30,
    elevation: 10,
    shadowColor: "#6366f1",
    shadowOpacity: 0.2,
  },
  statsValue: { fontSize: 42, fontWeight: "900", color: "#6366f1" },
  statsLabel: { fontSize: 12, color: "#64748b", textAlign: "center" },
  detailsRow: { flexDirection: "row", gap: 20 },
  menuItem: {
    width: "100%",
    padding: 15,
    backgroundColor: "white",
    borderRadius: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  version: { marginTop: 40, color: "#94a3b8", fontSize: 12 },
});
