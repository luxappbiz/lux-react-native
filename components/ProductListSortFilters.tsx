import { StyleSheet, View, Image } from 'react-native';
import { Button } from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';

import SelectDropdown from '@/components/SelectDropdown';

function ProductListSortFilters ({ order, onSort }) {

  const handleSort = () => {
    setOrder((order === 'desc') ? 'asc' : 'desc');
    setOrderBy('price');
  }

  return (
    <>
      <Button mode="outlined"
          onPress={() => {
            handleSort();
          }}
          icon={order === 'asc' ? 'sort-descending' : 'sort-ascending'}
        >
        {/*Price*/}
      </Button>
      <SelectDropdown 
        selectText="Select Category"
        options={categories}
        onSelect={(item) => {
          handleSelectCategory(item.value)
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
});

