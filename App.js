import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image } from "react-native";
import { colors } from "./styles/theme";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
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
      <Image source={require('./assets/shopping-cart.png')} style={styles.logo} resizeMode="contain" />
      <Text style={styles.appName}>SMARTCART</Text>
      <Text style={styles.statsTitle}>Zarządzanie danymi</Text>
      <Text style={styles.subtitle}>Wyczyść listę zakupów lub całe archiwum. Operacji nie można cofnąć.</Text>

      <TouchableOpacity style={[styles.menuItem, { marginTop: 30 }]} onPress={onClearAll}>
        <Text style={styles.menuItemText}>Wyczyść obecną listę</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem} onPress={onClearArchives}>
        <Text style={styles.menuItemText}>Wyczyść historię archiwum</Text>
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
    <SafeAreaProvider>
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: "#ffffff",
          tabBarInactiveTintColor: "#1e293b",
          tabBarStyle: { backgroundColor: '#FBBF24', paddingBottom: 5 },
          headerStyle: { backgroundColor: '#FBBF24' },
          headerTitleAlign: 'center',
          headerTitle: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image source={require('./assets/shopping-cart.png')} style={{ width: 36, height: 36 }} resizeMode="contain" />
              <Text style={{ fontSize: 20, fontWeight: '700', color: '#ffffff', letterSpacing: 3, fontFamily: 'monospace' }}>SMARTCART</Text>
            </View>
          ),
          headerShadowVisible: false,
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
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: 20,
  },
  logo: { width: 90, height: 90 },
  appName: { fontSize: 28, fontWeight: '700', color: colors.yellow, marginTop: 10, letterSpacing: 3, fontFamily: 'monospace' },
  statsTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 4,
    color: colors.gray,
    letterSpacing: 1,
    textAlign: 'center',
  },
  menuItem: {
    width: "100%",
    padding: 15,
    backgroundColor: colors.redLight,
    borderRadius: 10,
    marginTop: 10,
  },
  subtitle: { fontSize: 13, color: colors.grayLight, textAlign: 'center', marginTop: 6, lineHeight: 20, paddingHorizontal: 10 },
  menuItemText: { color: colors.red, fontWeight: "bold", textAlign: "center", fontSize: 15 },
  version: { marginTop: 40, color: colors.grayLight, fontSize: 12 },
});