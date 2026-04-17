import { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, 
  // useColorScheme 
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Colors } from '@/constants/Colors';

export default SelectDropdown = ({ selectText = 'Select an option', options, onSelect }) => {
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  // const theme = useColorScheme() ?? 'light';

  // Toggle the visibility of the dropdown
  const toggleDropdown = () => {
    setDropdownVisible(!dropdownVisible);
  };

  // Handle selection of an option
  const onOptionSelect = (item) => {
    setSelectedOption(item);
    onSelect(item); // Call the parent's onSelect function with the selected item
    setDropdownVisible(false); // Hide dropdown after selection
  };

  // Render each option in the dropdown
  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.optionItem}
      onPress={() => onOptionSelect(item)}
      accessible={true}
      accessibilityLabel={item.label}
      accessibilityRole="menuitem"
      testID={`dropdown-option-${item.value}`}
    >
      <Text>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container} accessible={true} accessibilityLabel="Dropdown menu">
      <TouchableOpacity 
        onPress={toggleDropdown} 
        style={styles.dropdownButton}
        accessible={true}
        accessibilityLabel={selectedOption ? selectedOption.label : selectText}
        accessibilityRole="button"
        accessibilityState={{ expanded: dropdownVisible }}
        testID="dropdown-button"
      >
        {(selectText !== '') ? (
          <>
            <Text style={styles.selectedOption}>
              {selectedOption ? selectedOption.label : selectText}
            </Text>
            <Ionicons
              name={dropdownVisible ? 'chevron-up' : 'chevron-down'}
              size={18}
            />
          </>
        ) : (
          <Ionicons
            name="filter"
            size={24}
          />
        )}
      </TouchableOpacity>
      {dropdownVisible && (
        <FlatList
          data={options}
          renderItem={renderItem}
          keyExtractor={(item) => item?.value?.toString()}
          style={styles.dropdownList}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderColor: '#d8d8d8',
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
    flex: 1
  },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 24,
    gap: 8,
  },
  selectedOption: {
    fontSize: 16,
  },
  optionItem: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    fontSize: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  dropdownList: {
    borderColor: '#ccc',
    borderWidth: 1,
    marginTop: 4,
  }
});
