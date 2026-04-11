import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Copy } from 'lucide-react-native';

const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/templates`; 

export default function TemplatesScreen() {
  const [templates, setTemplates] = useState([]);

  useFocusEffect(
    useCallback(() => {
      axios.get(API_URL).then(res => setTemplates(res.data)).catch(e => {});
    }, [])
  );

  const applyTemplate = async (id) => {
    try {
      await axios.post(`${API_URL}/apply/${id}`);
      Alert.alert("Sukces", "Produkty z szablonu dodane do listy!");
    } catch (e) {}
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={templates}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.info}>{item.items.length} produkty</Text>
            </View>
            <TouchableOpacity style={styles.btn} onPress={() => applyTemplate(item.id)}>
              <Copy size={20} color="white" />
              <Text style={styles.btnText}>Użyj</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 20 },
  card: { backgroundColor: 'white', padding: 20, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, elevation: 2 },
  name: { fontSize: 18, fontWeight: 'bold' },
  info: { color: '#64748b' },
  btn: { backgroundColor: '#6366f1', flexDirection: 'row', padding: 10, borderRadius: 8, gap: 5, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold' }
});