import { StyleSheet } from 'react-native';

export const colors = {
  yellow: '#FBBF24',
  green: '#10b981',
  red: '#ef4444',
  redLight: '#fef2f2',
  white: '#ffffff',
  dark: '#1e293b',
  gray: '#64748b',
  grayLight: '#94a3b8',
  grayBg: '#f1f5f9',
  border: '#e2e8f0',
};

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  deleteBtn: {
    padding: 8,
    backgroundColor: colors.redLight,
    borderRadius: 8,
  },
  primaryBtn: {
    backgroundColor: colors.yellow,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: colors.dark,
    fontWeight: 'bold',
    fontSize: 16,
  },
  greenBtn: {
    backgroundColor: colors.green,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: colors.grayBg,
    padding: 10,
    borderRadius: 8,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: colors.grayLight,
  },
});
