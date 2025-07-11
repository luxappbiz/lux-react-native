import React from 'react';
import { View, Text, StyleSheet, useColorScheme, ActivityIndicator } from 'react-native';
import MembershipScreen from '@/app/screens/membership';
import { useSubscriptionValidator } from '@/hooks/useSubscriptionValidator';

interface ProtectedConversationScreenProps {
    children: React.ReactNode;
    navigation: any;
}

export const ProtectedConversationScreen: React.FC<ProtectedConversationScreenProps> = ({ children, navigation }) => {
    const theme = useColorScheme();
    const { isValid: hasValidSubscription, isChecking } = useSubscriptionValidator();

    // Show loading while checking subscription
    if (isChecking || hasValidSubscription === null) {
        return (
            <View style={[styles.container, styles.centerContent, { backgroundColor: theme === 'dark' ? '#000' : '#fff' }]}>
                <ActivityIndicator size="large" color={theme === 'dark' ? '#fff' : '#000'} />
            </View>
        );
    }


    if (hasValidSubscription === false) {
        return <MembershipScreen />;
    }


    return <>{children}</>;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    centerContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});