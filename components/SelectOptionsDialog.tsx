import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Dialog, RadioButton, Button } from 'react-native-paper';

export default function SelectOptionsDialog(props) {
  const theme = 'dark';
  const [selected, setSelected] = useState(props.defaultSelected);
  const [reportModalVisible, setReportModalVisible] = useState(false);

  function confirmHandler() {
    props.onConfirm(selected);
  }

	return (
    <Dialog 
      visible={props.visible}
      onDismiss={() => {
        props.onCancel()
      }}
      style={{ backgroundColor: (theme == 'dark' ? 'black' : 'white' ) }}
    >
      <Dialog.Title style={{ color: '#fff' }}>{props.title}</Dialog.Title>
      <Dialog.Content>
        {(props.options && props.options.length > 0) && (
	        <RadioButton.Group onValueChange={value => setSelected(value)} value={selected}>
	        	{props.options.map((option: any, i: number) => {
	        		return (
			          <RadioButton.Item
			            key={option.value}
			            label={option.label}
			            value={option.value}
			            color="#fff"
			            labelStyle={{ color: 'white' }}
			          />
        			);
	        	})}
	        </RadioButton.Group>
      	)}
      </Dialog.Content>
      <Dialog.Actions>
        <Button
        	onPress={props.onCancel}
          textColor='#fff'
        >Cancel</Button>
        <Button 
          onPress={confirmHandler}
          textColor='#fff'
        >Confirm</Button>
      </Dialog.Actions>
    </Dialog>
	);
};

const styles = StyleSheet.create({
});
