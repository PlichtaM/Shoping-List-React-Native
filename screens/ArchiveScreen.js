import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Calendar } from 'lucide-react-native';

const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/archives`; 

export default function ArchiveScreen() {
  const [archivedLists, setArchivedLists] = useState([]);

  useFocusEffect(
    useCallback(() => {
      const fetchArchives = async () => {
        try {
          const res = await axios.get(API_URL);
          setArchivedLists(res.data);
        } catch (e) {
          console.error("Błąd pobierania archiwum:", e);
        }
      };

      fetchArchives();
    }, [])
  );

  const renderArchive = ({ item }) => (
    <View style={styles.archiveCard}>
      <View style={styles.dateRow}>
        <Calendar size={16} color="#6366f1" />
        <Text style={styles.dateText}>{item.date}</Text>
      </View>
      <Text style={styles.itemCount}>Produkty: {item.items.length}</Text>
      <View style={styles.itemsPreview}>
        {item.items.slice(0, 3).map((prod, idx) => (
          <Text key={idx} style={styles.previewText}>• {prod.name}</Text>
        ))}
        {item.items.length > 3 && <Text style={styles.previewText}>...</Text>}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={archivedLists}
        keyExtractor={item => item.id}
        renderItem={renderArchive}
        ListEmptyComponent={<Text style={styles.empty}>Brak archiwalnych list</Text>}
        contentContainerStyle={{ padding: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  archiveCard: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 2 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 5 },
  dateText: { fontWeight: '700', color: '#1e293b' },
  itemCount: { fontSize: 12, color: '#64748b', marginBottom: 10 },
  itemsPreview: { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },
  previewText: { fontSize: 13, color: '#475569' },
  empty: { textAlign: 'center', marginTop: 50, color: '#94a3b8' }
});