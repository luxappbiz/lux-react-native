import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Dialog, RadioButton, Button } from 'react-native-paper';

export default function SelectOptionsDialog(props) {
	console.log(props.options, props.options.length, props.options.length > 0);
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
      }}>
      <Dialog.Title>{props.title}</Dialog.Title>
      <Dialog.Content>
        {(props.options && props.options.length > 0) && (
	        <RadioButton.Group onValueChange={value => setSelected(value)} value={selected}>
	        	{props.options.map((option: any, i: number) => {
	        		return (
			          <RadioButton.Item label={option.label} value={option.value} />
        			);
	        	})}
	        </RadioButton.Group>
      	)}
      </Dialog.Content>
      <Dialog.Actions>
        <Button
        	onPress={props.onCancel}
         >Cancel</Button>
        <Button 
          onPress={confirmHandler}
         >Confirm</Button>
      </Dialog.Actions>
    </Dialog>
	);
};

const styles = StyleSheet.create({
});
