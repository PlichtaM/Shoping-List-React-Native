import React, { useState, useCallback } from 'react';
import { StyleSheet, FlatList, View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Trash2, Plus, CheckCircle2, Circle, Save } from 'lucide-react-native';

const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/items`;
const TEMPLATE_API = `${process.env.EXPO_PUBLIC_API_URL}/templates`;

const UNITS = ['szt', 'kg', 'g', 'l', 'ml', 'opak.'];

export default function ListScreen({ items, setItems, onArchive }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [unit, setUnit] = useState('szt');

  useFocusEffect(
    useCallback(() => {
      const fetchItems = async () => {
        try {
          const response = await axios.get(API_URL);
          setItems(response.data);
        } catch (error) {}
      };
      fetchItems();
    }, [setItems])
  );

  const addItem = async () => {
    if (!name.trim()) return;
    try {
      const res = await axios.post(API_URL, { name, amount: amount || '1', unit: unit, isBought: false });
      setItems([...items, res.data]);
      setName('');
      setAmount('');
      setUnit('szt');
    } catch (error) { console.error(error); }
  };

  const toggleStatus = async (id) => {
    try {
      const res = await axios.patch(`${API_URL}/${id}`);
      setItems(items.map(i => i.id === id ? res.data : i));
    } catch (error) { console.error(error); }
  };

  const deleteItem = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setItems(items.filter(i => i.id !== id));
    } catch (error) { console.error(error); }
  };

  const saveAsTemplate = async () => {
    if (!templateName.trim()) {
      Alert.alert("Błąd", "Wpisz nazwę dla nowego szablonu.");
      return;
    }
    if (items.length === 0) {
      Alert.alert("Błąd", "Nie można zapisać pustej listy jako szablonu.");
      return;
    }

    try {
      await axios.post(TEMPLATE_API, { name: templateName });
      Alert.alert("Sukces", `Szablon "${templateName}" został zapisany!`);
      setTemplateName(''); // Czyścimy input po zapisie
    } catch (error) {
      console.error(error);
      Alert.alert("Błąd", "Nie udało się zapisać szablonu.");
    }
  };

  return (
    <View style={styles.container}>

      {items.length > 0 && (
        <View style={styles.actionHeader}>
           <TouchableOpacity style={styles.archiveBtn} onPress={onArchive}>
             <Text style={styles.archiveBtnText}>Archiwizuj</Text>
           </TouchableOpacity>
           
           <View style={styles.templateRow}>
             <TextInput 
               style={styles.templateInput} 
               placeholder="Nazwa szablonu" 
               value={templateName} 
               onChangeText={setTemplateName} 
             />
             <TouchableOpacity style={styles.saveTemplateBtn} onPress={saveAsTemplate}>
                <Save color="white" size={20} />
             </TouchableOpacity>
           </View>
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity style={styles.row} onPress={() => toggleStatus(item.id)}>
              {item.isBought ? <CheckCircle2 color="#10b981" /> : <Circle color="#94a3b8" />}
              <View style={{ marginLeft: 10 }}>
                <Text style={[styles.name, item.isBought && styles.bought]}>{item.name}</Text>
                <Text style={styles.amountLabel}>Ilość: {item.amount} {item.unit}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteItem(item.id)}>
              <Trash2 color="#ef4444" size={20} />
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ padding: 20 }}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.inputWrapper}>
        <View style={styles.unitsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {UNITS.map(u => (
              <TouchableOpacity 
                key={u} 
                style={[styles.unitChip, unit === u && styles.unitChipActive]}
                onPress={() => setUnit(u)}
              >
                <Text style={[styles.unitText, unit === u && styles.unitTextActive]}>{u}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.inputArea}>
          <TextInput style={styles.input} placeholder="Produkt" value={name} onChangeText={setName} />
          <TextInput style={[styles.input, {width: 60}]} placeholder="Ilość" value={amount} onChangeText={setAmount} keyboardType="numeric" />
          <TouchableOpacity style={styles.addBtn} onPress={addItem}><Plus color="white" /></TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  actionHeader: { padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderColor: '#e2e8f0', gap: 10 },
  archiveBtn: { backgroundColor: '#38bdf8', padding: 12, borderRadius: 8, alignItems: 'center' },
  archiveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  templateRow: { flexDirection: 'row', gap: 10 },
  templateInput: { flex: 1, backgroundColor: '#f1f5f9', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  saveTemplateBtn: { backgroundColor: '#10b981', padding: 12, borderRadius: 8, justifyContent: 'center', alignItems: 'center', width: 50 },
  card: { backgroundColor: 'white', padding: 15, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, elevation: 2, marginHorizontal: 20, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#334155' },
  bought: { textDecorationLine: 'line-through', color: '#94a3b8' },
  amountLabel: { fontSize: 12, color: '#64748b', marginTop: 2 },
  inputWrapper: { backgroundColor: 'white', borderTopWidth: 1, borderColor: '#e2e8f0' },
  unitsRow: { paddingHorizontal: 20, paddingTop: 10, flexDirection: 'row' },
  unitChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#f1f5f9', marginRight: 8 },
  unitChipActive: { backgroundColor: '#6366f1' },
  unitText: { color: '#64748b', fontSize: 12, fontWeight: '600' },
  unitTextActive: { color: 'white' },
  inputArea: { flexDirection: 'row', padding: 20, paddingTop: 10, gap: 10 },
  input: { flex: 1, backgroundColor: '#f1f5f9', padding: 10, borderRadius: 8 },
  addBtn: { backgroundColor: '#6366f1', padding: 12, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }
});