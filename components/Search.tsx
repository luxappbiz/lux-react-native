import React, { useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const Search = ({ onSearch }) => {
  const [searchText, setSearchText] = useState('');

  // Function to handle search
  const handleSearch = () => {
    if (onSearch && typeof onSearch === 'function') {
      onSearch(searchText);
    }
  };

  const clearSearch = () => {
    if (onSearch && typeof onSearch === 'function') {
      setSearchText('');
      onSearch('');
    }    
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        {searchText === '' ? (
          <Ionicons name="search" size={24} color="#888" style={styles.searchIcon} />
        ) : (
          <Pressable onPress={clearSearch}>
            <Ionicons name="close" size={24} color="#888" style={styles.searchIcon} />            
          </Pressable>
        )}
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
      </View>
      <TouchableOpacity onPress={handleSearch} style={styles.searchButton}>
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
