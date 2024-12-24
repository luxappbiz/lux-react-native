
import { useColorScheme, View, Text, StyleSheet, Linking } from 'react-native';

const ExternalWebLink = ({ url, text }) => {
  const theme = useColorScheme();
  const handlePress = () => {
    Linking.openURL(url).catch(err => console.error('An error occurred', err));
  };

  return (
    <View style={styles.container}>
      <Text 
        style={[
          styles.linkText,
          (theme == 'dark' ? {color : '#ffffff'} : {color : '#000000'}),
        ]}
        onPress={handlePress}
      >
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  linkText: {
    textDecorationLine: 'underline',
  },
});

export default ExternalWebLink;
