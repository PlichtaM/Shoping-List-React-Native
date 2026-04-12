import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  ListChecks,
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
    } catch (error) {}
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