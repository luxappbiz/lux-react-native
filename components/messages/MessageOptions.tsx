import { useState } from 'react';
import { StyleSheet, View, Modal, Text, useColorScheme, Pressable } from 'react-native';
// import { Menu, MenuOptions, MenuOption, MenuTrigger } from 'react-native-popup-menu';
import { Button } from 'react-native-paper';

export default function MessageOptions({ options, visible, defaultSelected, onConfirm, onCancel }) {
  const theme = useColorScheme();
  const [selected, setSelected] = useState(defaultSelected);

  console.log(selected);

  const handleSelect = (value) => {
    setSelected(value);
  }

  function confirmHandler() {
    onConfirm(selected);
  }

  return (
    <Modal visible={visible} animationType="slide">
      <View
        style={[
          styles.container,
          (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
        ]}
      >
        {(options.length > 0) && (
          <View>
            {options.map((option: any, i: number) => {
              return (
                <Pressable style={styles.radioButton} key={i}
                  onPress={() => handleSelect(option.value)}
                >
                  <View style={
                    [
                      styles.radioButtonCircle, 
                      { borderColor: (option.value === selected ? 'transparent' : 'gray'),
                        backgroundColor: (option.value === selected ? 'gray' : 'transparent'),
                      }
                    ]
                  }
                  >
                    {(option.value === selected.value) && (
                      <View style={styles.selectedRb} />
                    )}
                  </View>
                  <Text style={(theme == 'dark' ? { color: '#ffffff' } : { color: '#000000' })}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
        <View style={styles.buttonContainer}>
          <View style={styles.button}>
            <Button 
              onPress={confirmHandler}
              icon="check" mode="outlined" 
              style={{ color: '#000000' }}
            >
              Confirm
            </Button>
          </View>
          <View style={styles.button}>
            <Button 
              onPress={onCancel}
              icon="close" mode="outlined" 
              style={{ color: '#000000' }}
            >
              Cancel
            </Button>
          </View>
        </View>
      </View>
    </Modal>
    /*
    <Menu opened={true} onBackdropPress={closeAll}>
      <MenuTrigger />
      <MenuOptions
        customStyles={{
          optionsContainer: {
            flex: 1,
            borderRadius: 8,
          },
        }}
      >
        <MenuOption key={data.id}>
          <Text>{data.id}</Text>
        </MenuOption>
        {options.map((option) => (
          <MenuOption key={option.id} onSelect={closeAll}>
            <Text>{option.label}</Text>
          </MenuOption>
        ))}
      </MenuOptions>
    </Menu>
    */
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    marginBottom: 24,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  radioButtonCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  selectedRb: {
    width: 16,
    height: 16,
    borderRadius: 5,
    backgroundColor: 'blue',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginTop: 16,
  },
  button: {
    width: '40%',
    marginHorizontal: 8,
  },
});
