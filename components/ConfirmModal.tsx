
import { StyleSheet, View, Modal, Text, useColorScheme } from 'react-native';
import { Button } from 'react-native-paper';

export default function ConfirmModal(props) {
  const theme = useColorScheme();
  function confirmHandler() {
    props.onConfirm();
  }

  return (
    <Modal visible={props.visible} animationType="slide">
      <View style={styles.textContainer}
        style={[
          styles.textContainer,
          (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
        ]}
      >
        <Text style={(theme == 'dark' ? { color: '#ffffff' } : { color: '#000000' })}>{props.text}</Text>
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
  buttonContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  button: {
    width: '40%',
    marginHorizontal: 8,
  },
});

