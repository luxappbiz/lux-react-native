import { useState } from 'react';
import { StyleSheet, View, Modal, Text, useColorScheme, Pressable } from 'react-native';
import { Button, RadioButton } from 'react-native-paper';

export default function SelectOptionsModal(props) {
  const [selected, setSelected] = useState(props.defaultSelected);
  const theme = useColorScheme();

  const handleSelect = (value) => {
    setSelected(value);
  }

  function confirmHandler() {
    props.onConfirm(selected);
  }

  return (
    <Modal visible={props.visible} animationType="slide">
      <View style={styles.textContainer}
        style={[
          styles.textContainer,
          (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
        ]}
      >
        {props.text && (
          <View style={{ marginBottom: 16 }}>
            <Text style={[
              (theme == 'dark' ? { color: '#ffffff' } : { color: '#000000' }),
              { fontSize: 20 },
            ]}>{props.text}</Text>
          </View>
        )}
        {(props.options && props.options.length) && (
          <View>
            {props.options.map((option: any, i: number) => {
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
                    {option.value === selected.value && <View style={styles.selectedRb} />}
                  </View>
                  {/*
                  <RadioButton
                    value={option.value}
                    status={ checked === option.value ? 'checked' : 'unchecked' }
                    onPress={() => setChecked(option.value)}
                  />
                  */}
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
              onPress={props.onCancel}
              icon="close" mode="outlined" 
              style={{ color: '#000000' }}
            >
              Cancel
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  textContainer: {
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

