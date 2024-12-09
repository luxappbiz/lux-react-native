import React, { useCallback, useEffect, useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const Search = ({ onSearch , searchText, setSearchText }) => {

  const clearSearch = useCallback(() => {
    setSearchText(null)
    onSearch();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        {searchText ? (
          <Pressable onPress={clearSearch}>
            <Ionicons name="close" size={24} color="#888" style={styles.searchIcon} />            
          </Pressable>
        ) : (
          <Ionicons name="search" size={24} color="#888" style={styles.searchIcon} />
        )}
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
      </View>
      <TouchableOpacity onPress={onSearch} style={styles.searchButton}>
        <Ionicons name="search" size={16} color="#fff" style={styles.searchIcon} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    backgroundColor: '#fff',
    borderColor: '#d8d8d8',
    borderRadius: 25,
    borderWidth: 1,
    elevation: 2,
  },
  searchContainer: {
    flex: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
  },
  searchButton: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 8,
    borderRadius: 25,
    marginLeft: 8,
  },
  // searchButtonText: {
  //   color: '#fff',
  //   fontWeight: 'bold',
  // }
});

export default Search;
