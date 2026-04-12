import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Copy, Trash2, Edit2, Check, ChevronDown, ChevronUp } from 'lucide-react-native';

const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/templates`; 

export default function TemplatesScreen() {
  const [templates, setTemplates] = useState([]);
  
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const fetchTemplates = useCallback(() => {
    axios.get(API_URL).then(res => setTemplates(res.data)).catch(e => console.error(e));
  }, []);

  useFocusEffect(fetchTemplates);

  const applyTemplate = async (id) => {
    try {
      await axios.post(`${API_URL}/apply/${id}`);
      Alert.alert("Sukces", "Produkty z szablonu dodane do listy!");
    } catch (e) {
      Alert.alert("Błąd", "Nie udało się zaaplikować szablonu");
    }
  };

  const deleteTemplate = async (id) => {
    Alert.alert(
      "Usuń szablon", "Czy na pewno chcesz usunąć ten szablon?",
      [
        { text: "Anuluj", style: "cancel" },
        { 
          text: "Usuń", style: "destructive",
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/${id}`);
              setTemplates(templates.filter(t => t.id !== id));
            } catch (e) { Alert.alert("Błąd", "Nie udało się usunąć szablonu"); }
          }
        }
      ]
    );
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    try {
      const res = await axios.patch(`${API_URL}/${id}`, { name: editName });
      setTemplates(templates.map(t => t.id === id ? res.data : t));
      setEditingId(null);
    } catch (e) { Alert.alert("Błąd", "Nie udało się zapisać zmian"); }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={templates}
        keyExtractor={item => item.id}
        renderItem={({item}) => {
          const isExpanded = expandedId === item.id;
          
          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.infoCol}>
                  {editingId === item.id ? (
                    <View style={styles.editTitleRow}>
                      <TextInput 
                        style={styles.editInput} 
                        value={editName} 
                        onChangeText={setEditName} 
                        autoFocus 
                      />
                      <TouchableOpacity onPress={() => saveEdit(item.id)}>
                        <Check color="#10b981" size={20} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.titleRow}>
                      <Text style={styles.name}>{item.name}</Text>
                      <TouchableOpacity onPress={() => startEditing(item)}>
                        <Edit2 size={16} color="#64748b" />
                      </TouchableOpacity>
                    </View>
                  )}
                  <Text style={styles.info}>{item.items.length} produkty</Text>
                  
                  {!isExpanded && (
                    <Text style={styles.previewText} numberOfLines={1}>
                      {item.items.map(i => i.name).join(", ")}
                    </Text>
                  )}
                </View>
                
                <View style={styles.actionsGroup}>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteTemplate(item.id)}>
                    <Trash2 size={20} color="#ef4444" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.btn} onPress={() => applyTemplate(item.id)}>
                    <Copy size={20} color="white" />
                    <Text style={styles.btnText}>Użyj</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {isExpanded && (
                <View style={styles.expandedContent}>
                  {item.items.map((prod, idx) => (
                    <View key={idx} style={styles.expandedItem}>
                      <Text style={styles.expandedItemName}>• {prod.name}</Text>
                      <Text style={styles.expandedItemAmount}>{prod.amount} {prod.unit}</Text>
                    </View>
                  ))}
                </View>
              )}

              {item.items.length > 0 && (
                <TouchableOpacity style={styles.expandToggleBtn} onPress={() => toggleExpand(item.id)}>
                  <Text style={styles.expandToggleText}>
                    {isExpanded ? "Zwiń listę" : "Rozwiń pełną listę"}
                  </Text>
                  {isExpanded ? <ChevronUp size={16} color="#94a3b8" /> : <ChevronDown size={16} color="#94a3b8" />}
                </TouchableOpacity>
              )}
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>Brak zapisanych szablonów</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 20 },
  card: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  infoCol: { flex: 1, paddingRight: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  editTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  info: { color: '#64748b', fontSize: 12 },
  previewText: { color: '#94a3b8', fontSize: 12, marginTop: 4, fontStyle: 'italic' },
  actionsGroup: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  btn: { backgroundColor: '#6366f1', flexDirection: 'row', padding: 8, borderRadius: 8, gap: 5, alignItems: 'center' },
  deleteBtn: { padding: 8, backgroundColor: '#fef2f2', borderRadius: 8 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  editInput: { backgroundColor: '#f1f5f9', padding: 5, borderRadius: 6, fontSize: 16, flex: 1, borderWidth: 1, borderColor: '#e2e8f0' },
  
  expandedContent: { marginTop: 15, paddingTop: 10, borderTopWidth: 1, borderColor: '#f1f5f9' },
  expandedItem: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6, paddingHorizontal: 5 },
  expandedItemName: { color: '#475569', fontSize: 14 },
  expandedItemAmount: { color: '#64748b', fontSize: 14, fontWeight: '600' },
  expandToggleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 15, paddingTop: 10, borderTopWidth: 1, borderColor: '#f8fafc', gap: 5 },
  expandToggleText: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  
  empty: { textAlign: 'center', marginTop: 50, color: '#94a3b8' }
});