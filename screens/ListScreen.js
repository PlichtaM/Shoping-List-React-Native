import React, { useState, useCallback, useEffect } from 'react';
import { StyleSheet, FlatList, View, Text, TextInput, TouchableOpacity, Keyboard, Alert, ScrollView } from 'react-native';
import { colors, globalStyles } from '../styles/theme';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Trash2, Plus, CheckCircle2, Circle, Save, Edit2, Check } from 'lucide-react-native';

const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/items`;
const TEMPLATE_API = `${process.env.EXPO_PUBLIC_API_URL}/templates`;

const UNITS = ['szt', 'kg', 'g', 'l', 'ml', 'opak.'];

export default function ListScreen({ items, setItems, onArchive }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [unit, setUnit] = useState('szt');
  
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', e => setKeyboardHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardHeight(0));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const totalItems = items.length;
  const boughtItems = items.filter(i => i.isBought).length;
  const progress = totalItems > 0 ? (boughtItems / totalItems) * 100 : 0;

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
    } catch (error) {}
  };

  const toggleStatus = async (id) => {
    if (editingId === id) return; 
    try {
      const res = await axios.patch(`${API_URL}/${id}`);
      setItems(items.map(i => i.id === id ? res.data : i));
    } catch (error) {}
  };

  const deleteItem = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setItems(items.filter(i => i.id !== id));
    } catch (error) {}
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditAmount(item.amount.toString());
  };

  const saveEdit = async (id) => {
    try {
      const res = await axios.patch(`${API_URL}/${id}`, { amount: editAmount });
      setItems(items.map(i => i.id === id ? res.data : i));
      setEditingId(null);
    } catch (error) {}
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
      setTemplateName('');
    } catch (error) {
      Alert.alert("Błąd", "Nie udało się zapisać szablonu.");
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: keyboardHeight > 0 ? Math.max(0, keyboardHeight - 55) : 0 }]}>
      {totalItems > 0 && (
        <View style={styles.statsContainer}>
          <View style={styles.statsTextRow}>
            <Text style={styles.statsLabel}>Postęp zakupów: {boughtItems} / {totalItems}</Text>
            <Text style={styles.statsLabel}>{Math.round(progress)}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
          </View>
        </View>
      )}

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
        style={{ flex: 1 }}
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.row} 
              onPress={() => toggleStatus(item.id)} 
              activeOpacity={editingId === item.id ? 1 : 0.2}
            >
              {item.isBought ? <CheckCircle2 color="#10b981" /> : <Circle color="#94a3b8" />}
              <View style={{ marginLeft: 10 }}>
                <Text style={[styles.name, item.isBought && styles.bought]}>{item.name}</Text>
                
                {editingId === item.id ? (
                  <View style={styles.editRow}>
                    <Text style={styles.amountLabel}>Ilość: </Text>
                    <TextInput 
                      style={styles.editInput} 
                      value={editAmount} 
                      onChangeText={setEditAmount} 
                      keyboardType="numeric" 
                      autoFocus 
                    />
                    <Text style={styles.amountLabel}> {item.unit}</Text>
                    <TouchableOpacity style={{marginLeft: 10}} onPress={() => saveEdit(item.id)}>
                      <Check color="#10b981" size={18} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.editRow}>
                    <Text style={styles.amountLabel}>Ilość: {item.amount} {item.unit}</Text>
                    <TouchableOpacity style={{marginLeft: 8}} onPress={() => startEditing(item)}>
                      <Edit2 size={14} color="#64748b" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteItem(item.id)}>
              <Trash2 color="#ef4444" size={20} />
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ padding: 15 }}
      />

      <View style={styles.inputWrapper}>
        <View style={styles.unitsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {UNITS.map(u => (
              <TouchableOpacity key={u} style={[styles.unitChip, unit === u && styles.unitChipActive]} onPress={() => setUnit(u)}>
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: globalStyles.container,
  statsContainer: { backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 15, paddingBottom: 5 },
  statsTextRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  statsLabel: { fontSize: 13, fontWeight: 'bold', color: colors.gray },
  progressBarBg: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: colors.green },
  actionHeader: { padding: 15, backgroundColor: colors.white, borderBottomWidth: 1, borderColor: colors.border, gap: 10 },
  archiveBtn: { ...globalStyles.primaryBtn },
  archiveBtnText: { ...globalStyles.primaryBtnText },
  templateRow: { flexDirection: 'row', gap: 10 },
  templateInput: { flex: 1, ...globalStyles.input, borderWidth: 1, borderColor: colors.border },
  saveTemplateBtn: { ...globalStyles.greenBtn, width: 50 },
  card: { ...globalStyles.card, flexDirection: 'row', justifyContent: 'space-between', borderRadius: 10, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.dark },
  bought: { textDecorationLine: 'line-through', color: colors.grayLight },
  amountLabel: { fontSize: 12, color: colors.gray },
  inputWrapper: { backgroundColor: colors.white, borderTopWidth: 1, borderColor: colors.border },
  unitsRow: { paddingHorizontal: 15, paddingTop: 10, flexDirection: 'row' },
  unitChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.grayBg, marginRight: 8 },
  unitChipActive: { backgroundColor: colors.yellow },
  unitText: { color: colors.gray, fontSize: 12, fontWeight: '600' },
  unitTextActive: { color: colors.dark },
  inputArea: { flexDirection: 'row', padding: 15, paddingTop: 10, gap: 10 },
  input: { flex: 1, ...globalStyles.input },
  addBtn: { ...globalStyles.greenBtn },
  editRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  editInput: { backgroundColor: colors.grayBg, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, width: 50, textAlign: 'center', fontSize: 12 },
});