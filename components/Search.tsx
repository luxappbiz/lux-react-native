import { useCallback, useState } from 'react';
import { useColorScheme, View, TextInput, StyleSheet, Text, Pressable, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { breakpoints } from '@/constants/Utilities';

const { width } = Dimensions.get('window');

const Search = ({ onSearch , searchText, setSearchText }) => {
  const theme = useColorScheme();

  const clearSearch = useCallback(() => {
    setSearchText(null)
    onSearch();
  }, []);

  return (
    <View style={[
      styles.container,
      { backgroundColor: (theme == 'dark' ? '#000' : '#fff') },
    ]}>
      <View style={styles.searchContainer}>
        {searchText && (
          <Pressable onPress={clearSearch}>
            <Ionicons name="close" size={24} color="#888" />            
          </Pressable>
        )}
        <TextInput
          style={[
            styles.searchInput,
            {
              paddingLeft: (searchText ? 4 : 28),
              color: (theme == 'dark' ? '#fff' : '#000'),
            },
          ]}
          placeholder="Search..."
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
      </View>
      <Pressable onPress={onSearch} style={styles.searchButton}>
        <Ionicons name="search" size={16} color="#fff" style={styles.searchIcon} />
        {width >= breakpoints.md && (
          <Text style={{ color: '#fff', marginLeft: 4 }}>Search</Text>
        )}
      </Pressable>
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
  searchInput: {
    flex: 1,
    paddingVertical: 8
  },
  searchButton: {
    flexDirection: 'row',
    backgroundColor: '#000',
    padding: 8,
    borderRadius: 25,
    marginLeft: 8,
  },
});

export default Search;
