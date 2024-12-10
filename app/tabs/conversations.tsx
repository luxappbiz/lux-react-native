import { RootStackParamList } from '@/constants/RootStackParamList';
import { ProductCardStyles } from '@/constants/RootStyles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, Pressable, View, useColorScheme, FlatList } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';
import { ActivityIndicator, SegmentedButtons, Button, Text, IconButton, TextInput } from 'react-native-paper';
// import { RefreshControl } from 'react-native-gesture-handler';

import SkeletonLoader from '@/components/SkeletonLoader';
import ConversationItem from '@/components/chats/ConversationItem';
import ConfirmModal from '@/components/ConfirmModal';

export default function ConversationsTab(navigation: any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [confirmModalShow, setConfirmModalShow] = useState(false);

  const conversations = [
    {
      id: 1,
      sender_user_id: 1,
      receiver_user_id: 2,
    },
    {
      id: 2,
      sender_user_id: 1,
      receiver_user_id: 2,
    },
    {
      id: 3,
      sender_user_id: 1,
      receiver_user_id: 2,
    },
  ];

  useEffect(() => {
    setLoading(false);
  }, [])

  return (
    <View style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}>
      <ScrollView 
        style={styles.conversationsList}
        // refreshControl={
        //   <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        // }
      >
        {loading && (
          <>
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
            ))}
          </>
        )}
        {(!loading) && (
          <View>
            <FlatList 
              data={conversations}
              renderItem={({item}) => {
                return (
                  <ConversationItem 
                    data={item}
                  />
                );
              }}
              keyExtractor={item => item.id.toString()}
              contentContainerStyle={styles.flatList}
              inverted
            />
          </View>
        )}
      </ScrollView>
      <ConfirmModal 
        text="Are you sure you want to delete this conversation?" 
        visible={confirmModalShow} 
        onConfirm={async () => {
          setConfirmModalShow(false);
          await handleDeleteChatConversation(productIDToDelete);
        }}
        onCancel={() => {
          setConfirmModalShow(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonLoaderItem: {
    marginBottom: 16,
  },
  conversationsList: {
    padding: 16,
  },
});
