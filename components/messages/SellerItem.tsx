
import { useColorScheme, StyleSheet, Text, View, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SellerItem({ seller, openConversation }) {
  const theme = useColorScheme();

  return (
    <View style={[
      styles.seller,
      (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
    ]}>
      <Image
        style={styles.sellerImage}
        source={{ uri: seller.image_url }}
      />
      <View style={styles.sellerBody}>
        <View style={styles.sellerBodyInner}>
          <Text style={[
            styles.sellerName,
            (theme == 'dark' ? { color: '#ffffff' } : { color: '#000000' }),
          ]}>{seller.name}</Text>
        </View>
        <Pressable onPress={() => {
          openConversation(seller.id)
        }}>
          <Ionicons name="chatbubbles-outline" size={24} color="#888" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seller: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 8,
    borderColor: '#d8d8d8',
    borderWidth: 1,
  },
  sellerImage: {
    width: 64,
    height: 64,
    padding: 8,
    borderRadius: 8,
  },
  sellerBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
