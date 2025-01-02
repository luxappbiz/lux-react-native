// import { useState } from 'react';
import { StyleSheet, View, FlatList, Text, useColorScheme, Pressable } from 'react-native';

export default function MessageOptions({ show, options, onSelect }) {
  const theme = useColorScheme();

  const onHandleSelect = (value) => {
    onSelect(value);
  }

  return (
    <>
      {show && (
        <View style={styles.container}>
          <FlatList
            data={options}
            renderItem={({ item }) => (
              <Pressable style={styles.optionItem} onPress={() => { onHandleSelect(item.value); }}>
                <Text>{item.label}</Text>
              </Pressable>
            )}
            keyExtractor={(item, index) => index.toString()}
          />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    padding: 8,
    borderRadius: 8,
    marginTop: 2,
  },
  optionItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#888',
  },
});
