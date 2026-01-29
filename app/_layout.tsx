import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { Colors } from '../constants/Colors';

import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
    return (
        <AuthProvider>
            <View style={{ flex: 1, backgroundColor: Colors.dark.background }}>
                <StatusBar style="light" />
                <Stack
                    screenOptions={{
                        headerStyle: {
                            backgroundColor: Colors.dark.background,
                        },
                        headerTintColor: Colors.dark.text,
                        headerShadowVisible: false,
                        headerShown: false,
                        contentStyle: {
                            backgroundColor: Colors.dark.background,
                        },
                        animation: 'fade',
                    }}
                >
                    <Stack.Screen name="index" />
                </Stack>
            </View>
        </AuthProvider>
    );
}
