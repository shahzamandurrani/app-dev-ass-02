import React from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';

import { formatElapsed } from '../lib/formatElapsed';
import { useSession } from '../session/SessionContext';

export default function LapsScreen() {
  const { history, clearHistory } = useSession();
  const isEmpty = history.length === 0;

  return (
    <View testID="laps-screen" style={styles.screen}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>History</Text>
        <Pressable
          testID="clear-history-button"
          disabled={isEmpty}
          onPress={clearHistory}
          style={({ pressed }) => [
            styles.clearButton,
            { borderColor: isEmpty ? '#2C2C2E' : '#FF453A' },
            pressed && !isEmpty && { opacity: 0.7 }
          ]}
        >
          <Text 
            testID="clear-history-label" 
            style={[
              styles.clearLabel,
              { color: isEmpty ? '#48484A' : '#FF453A' }
            ]}
          >
            Clear
          </Text>
        </Pressable>
      </View>
      
      <FlatList
        testID="laps-list"
        data={history}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View testID={`lap-row-${item.id}`} style={styles.row}>
            <Text testID={`lap-index-${item.id}`} style={styles.rowIndex}>
              Run {item.run} &middot; Lap {item.index}
            </Text>
            <Text testID={`lap-time-${item.id}`} style={styles.rowTime}>
              {formatElapsed(item.ms)}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text testID="laps-empty" style={styles.empty}>
            No finished runs yet. Laps move here when you reset the stopwatch.
          </Text>
        }
      />
    </View>
  );
}

const styles = {
  screen: { flex: 1, backgroundColor: '#000000', paddingTop: 24 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  heading: {
    fontSize: 28,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  clearButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  listContent: { flexGrow: 1 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  rowIndex: { fontSize: 16, color: '#EBEBF5' },
  rowTime: { fontSize: 16, color: '#FF9500', fontVariant: ['tabular-nums'] },
  empty: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 40,
    paddingHorizontal: 40,
    lineHeight: 22,
  },
};