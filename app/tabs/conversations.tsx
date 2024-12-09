import { RootStackParamList } from '@/constants/RootStackParamList';
import { ProductCardStyles } from '@/constants/RootStyles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState, useLayoutEffect } from 'react';
import { StyleSheet, ScrollView, Pressable, View, useColorScheme, FlatList } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';

import { ActivityIndicator, SegmentedButtons, Button, Text, IconButton, TextInput } from 'react-native-paper';

import ProfileProductCard from '@/components/ProfileProductCard';
import SkeletonLoader from '@/components/SkeletonLoader';
import ConfirmModal from '@/components/ConfirmModal';
import { RefreshControl } from 'react-native-gesture-handler';

import { ThemeStyles } from '@/constants/Theme';

export default function ConversationsTab(navigation: any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  return (
    <View style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}>
      <ScrollView 
        style={styles.conversationsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {loading && (
          <>
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
            ))}
          </>
        )}
        {(!loading) && (
          <View>
            <FlatList />
          </View>
        )}
      </ScrollView>
      <ConfirmModal 
        text="Are you sure you want to delete this chat conversation?" 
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

  },
});
