import { useCallback } from 'react';
import { useColorScheme, View, TextInput, StyleSheet, Text, Pressable, Dimensions, Platform } from 'react-native';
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
        backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : '#fff',
        ...Platform.select({
          ios: {
            shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.08)',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.3 : 1,
            shadowRadius: 8,
          },
          android: {
            elevation: isDark ? 0 : 2,
          },
        }),
      },
    ]}>
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={18}
          color={isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)'}
          style={styles.searchIconLeft}
        />
        <TextInput
          style={[
            styles.searchInput,
            { color: textColor },
          ]}
          placeholder="Search luxury items..."
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'}
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
        {searchText && (
          <Pressable onPress={clearSearch} style={styles.clearButton}>
            <Ionicons
              name="close-circle"
              size={18}
              color={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.3)'}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    height: 48,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIconLeft: {
    marginLeft: 14,
  },
  clearButton: {
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    fontSize: 15,
  },
});

export default Search;
