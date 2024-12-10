
import { StyleSheet, Text, View, Image } from 'react-native';

export default function ConversationItem ({ data }) {
  return (
    <View style={styles.container}>
      <Image 
        source={require('@/assets/images/lux-logo.png')}
        resizeMode='contain' style={styles.image}
      />
      <View style={styles.conversationInfo}>
        <Text>Receiver User Name - 12/9/2024</Text>
        <Text>Preview {data.id} message...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 16,
  },
  image: {
    height: 56,
    width: 56,
    backgroundColor: '#ffffff',
    borderRadius: '50%',
  },
  conversationInfo: {
    flexDirection: 'column',
  }
});
