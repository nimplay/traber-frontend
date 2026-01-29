import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Mail, Lock } from 'lucide-react-native';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
    const router = useRouter();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Por favor llena todos los campos');
            return;
        }

        setIsLoading(true);
        try {
            const user = await authService.login(email, password);
            if (user) {
                await login(user);
                router.replace('/');
            } else {
                Alert.alert('Error', 'Credenciales inválidas');
            }
        } catch (error) {
            Alert.alert('Error', 'Ocurrió un error al iniciar sesión');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>

                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Bienvenido de nuevo</Text>
                    <Text style={styles.headerSub}>Ingresa tus credenciales para continuar.</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Correo Electrónico</Text>
                        <View style={styles.inputWrapper}>
                            <Mail color={Colors.dark.textMuted} size={20} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="tu@email.com"
                                placeholderTextColor="#666"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Contraseña</Text>
                        <View style={styles.inputWrapper}>
                            <Lock color={Colors.dark.textMuted} size={20} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="#666"
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                            />
                        </View>
                    </View>

                    <TouchableOpacity style={styles.forgotPassword}>
                        <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.submitButton, isLoading && { opacity: 0.7 }]}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        <Text style={styles.submitButtonText}>
                            {isLoading ? 'Cargando...' : 'Iniciar Sesión'}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.registerRow}>
                        <Text style={styles.registerText}>¿No tienes cuenta?</Text>
                        <TouchableOpacity onPress={() => router.push('/auth/role-select')}>
                            <Text style={styles.registerLink}>Regístrate</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    scrollContent: { padding: 20, paddingTop: 60, paddingBottom: 40 },
    backButton: { marginBottom: 30 },
    header: { marginBottom: 40 },
    headerTitle: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 10 },
    headerSub: { color: Colors.dark.textMuted, fontSize: 16 },

    form: { gap: 20 },
    inputGroup: { gap: 8 },
    label: { color: '#ccc', fontSize: 14, fontWeight: '600', marginLeft: 5 },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
        paddingHorizontal: 15,
        height: 56,
    },
    inputIcon: { marginRight: 10 },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
    },

    forgotPassword: { alignSelf: 'flex-end' },
    forgotPasswordText: { color: Colors.dark.primary, fontSize: 14 },

    submitButton: {
        backgroundColor: Colors.dark.primary,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    submitButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold' },

    registerRow: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 10 },
    registerText: { color: '#888' },
    registerLink: { color: Colors.dark.primary, fontWeight: 'bold' },
});
