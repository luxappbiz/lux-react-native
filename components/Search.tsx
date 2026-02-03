import { useCallback } from 'react';
import { useColorScheme, View, TextInput, StyleSheet, Text, Pressable, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { breakpoints } from '@/constants/Utilities';

const { width } = Dimensions.get('window');

const Search = ({ onSearch, searchText, setSearchText }: any) => {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const textColor = isDark ? '#fff' : '#000';

  const clearSearch = useCallback(() => {
    setSearchText(null);
    onSearch();
  }, []);

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
        borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
      },
    ]}>
      <View style={styles.searchContainer}>
        {!searchText && (
          <Ionicons
            name="search"
            size={18}
            color={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)'}
            style={styles.searchIconLeft}
          />
        )}
        {searchText && (
          <Pressable onPress={clearSearch} style={styles.clearButton}>
            <Ionicons
              name="close-circle"
              size={20}
              color={isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)'}
            />
          </Pressable>
        )}
        <TextInput
          style={[
            styles.searchInput,
            { color: textColor },
          ]}
          placeholder="Search products..."
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)'}
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
      </View>
      <Pressable
        onPress={onSearch}
        style={[
          styles.searchButton,
          {
            backgroundColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.85)',
          }
        ]}
      >
        <Ionicons name="search" size={16} color="#fff" />
        {width >= breakpoints.md && (
          <Text style={styles.searchButtonText}>Search</Text>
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
    borderRadius: 14,
    borderWidth: 1,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIconLeft: {
    marginLeft: 10,
  },
  clearButton: {
    marginLeft: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    fontSize: 15,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginLeft: 4,
  },
  searchButtonText: {
    color: '#fff',
    marginLeft: 6,
    fontWeight: '600',
    fontSize: 14,
  },
});

export default Search;
