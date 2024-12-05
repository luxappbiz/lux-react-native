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
        <Text style={styles.searchButtonText}>Search</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 25,
    elevation: 2,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  searchButton: {
    backgroundColor: '#000000',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginLeft: 10,
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  }
});

export default Search;
