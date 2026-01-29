import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../constants/Colors';
import { ArrowRight } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// Placeholder background image - dark aesthetic
const BG_IMAGE = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop";

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <ImageBackground source={{ uri: BG_IMAGE }} style={styles.backgroundImage} resizeMode="cover">
                <View style={styles.overlay} />

                <View style={styles.content}>
                    <View style={styles.header}>
                        <View style={styles.logoBox}>
                            <Text style={styles.logoText}>T</Text>
                        </View>
                        <Text style={styles.appName}>Truber</Text>
                    </View>

                    <Text style={styles.tagline}>
                        Tu solución experta,{'\n'}al instante.
                    </Text>
                    <Text style={styles.subTagline}>
                        Conecta con profesionales verificados o ofrece tus servicios de manera segura.
                    </Text>

                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={() => router.push('/auth/role-select')}
                        >
                            <Text style={styles.primaryButtonText}>Comenzar Ahora</Text>
                            <ArrowRight color="#000" size={20} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={() => router.push('/auth/login')}
                        >
                            <Text style={styles.secondaryButtonText}>Ya tengo cuenta</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    backgroundImage: {
        width: width,
        height: height,
        justifyContent: 'flex-end',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(11, 12, 16, 0.7)',
    },
    content: {
        padding: 30,
        paddingBottom: 60,
        width: '100%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
    },
    logoBox: {
        width: 40,
        height: 40,
        backgroundColor: Colors.dark.primary,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    logoText: {
        color: '#000',
        fontWeight: '900',
        fontSize: 24,
    },
    appName: {
        color: '#fff',
        fontSize: 28,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    tagline: {
        color: '#fff',
        fontSize: 42,
        fontWeight: 'bold',
        lineHeight: 48,
        marginBottom: 15,
    },
    subTagline: {
        color: Colors.dark.textMuted,
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 40,
        maxWidth: '90%',
    },
    actions: {
        gap: 15,
    },
    primaryButton: {
        backgroundColor: Colors.dark.primary,
        paddingVertical: 18,
        paddingHorizontal: 20,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    primaryButtonText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryButton: {
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    secondaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    }
});
