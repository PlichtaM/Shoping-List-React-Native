import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { colors, globalStyles } from '../styles/theme';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { Calendar, Trash2 } from 'lucide-react-native';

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

  const deleteArchive = (id) => {
    Alert.alert(
      'Usuń archiwum',
      'Czy na pewno chcesz usunąć tę listę z archiwum?',
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Usuń',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/${id}`);
              setArchivedLists(prev => prev.filter(a => a.id !== id));
            } catch (e) {
              Alert.alert('Błąd', 'Nie udało się usunąć archiwum.');
            }
          },
        },
      ]
    );
  };

  const renderArchive = ({ item }) => (
    <View style={styles.archiveCard}>
      <View style={styles.cardHeader}>
        <View style={styles.dateRow}>
          <Calendar size={22} color="#FBBF24" />
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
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
  container: globalStyles.container,
  archiveCard: globalStyles.card,
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateText: { fontWeight: '700', color: colors.dark },
  itemCount: { fontSize: 12, color: colors.gray, marginBottom: 10 },
  itemsPreview: { borderTopWidth: 1, borderTopColor: colors.grayBg, paddingTop: 8 },
  previewText: { fontSize: 13, color: colors.gray },
  deleteBtn: globalStyles.deleteBtn,
  empty: globalStyles.emptyText,
});
