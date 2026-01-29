import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, User, Mail, Lock } from 'lucide-react-native';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function RegisterClientScreen() {
    const router = useRouter();
    const { login } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password) {
            Alert.alert('Error', 'Por favor llena todos los campos');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Las contraseñas no coinciden');
            return;
        }

        setIsLoading(true);
        try {
            const newUser = await authService.register({
                name,
                email,
                password,
                role: 'client',
                image: `https://randomuser.me/api/portraits/lego/${Math.floor(Math.random() * 10)}.jpg`
            });
            await login(newUser);
            router.replace('/');
        } catch (error) {
            Alert.alert('Error', 'No se pudo crear la cuenta');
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
                    <Text style={styles.headerTitle}>Crear cuenta Cliente</Text>
                    <Text style={styles.headerSub}>Únete para encontrar a los mejores profesionales.</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Nombre Completo</Text>
                        <View style={styles.inputWrapper}>
                            <User color={Colors.dark.textMuted} size={20} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Ej. Juan Pérez"
                                placeholderTextColor="#666"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Correo Electrónico</Text>
                        <View style={styles.inputWrapper}>
                            <Mail color={Colors.dark.textMuted} size={20} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="juan@ejemplo.com"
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

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Confirmar Contraseña</Text>
                        <View style={styles.inputWrapper}>
                            <Lock color={Colors.dark.textMuted} size={20} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="#666"
                                secureTextEntry
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                            />
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.submitButton, isLoading && { opacity: 0.7 }]}
                        onPress={handleRegister}
                        disabled={isLoading}
                    >
                        <Text style={styles.submitButtonText}>
                            {isLoading ? 'Creando...' : 'Crear Cuenta'}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.loginRow}>
                        <Text style={styles.loginText}>¿Ya tienes cuenta?</Text>
                        <TouchableOpacity onPress={() => router.push('/auth/login')}>
                            <Text style={styles.loginLink}>Iniciar Sesión</Text>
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

    submitButton: {
        backgroundColor: Colors.dark.primary,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
    },
    submitButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold' },

    loginRow: { flexDirection: 'row', justifyContent: 'center', gap: 5 },
    loginText: { color: '#888' },
    loginLink: { color: Colors.dark.primary, fontWeight: 'bold' },
});
