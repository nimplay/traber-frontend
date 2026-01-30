import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, User, Mail, Lock, Wrench, ChevronDown } from 'lucide-react-native';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function RegisterProviderScreen() {
    const router = useRouter();
    const { login } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [category, setCategory] = useState<any>(null);
    const [showCategories, setShowCategories] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const fetched = await authService.getServices();
            setCategories(fetched.map((s: any) => ({ label: s.name, value: s.slug })));
        };
        fetchCategories();
    }, []);

    const handleRegister = async () => {
        if (!name || !email || !password || !category) {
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
                role: 'provider',
                type: category.value,
                rating: 5.0,
                jobs: 0,
                image: `https://randomuser.me/api/portraits/lego/${Math.floor(Math.random() * 10)}.jpg`,
                about: `Especialista en ${category.label}.`,
                latitude: 10.3440,
                longitude: -67.0420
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
                    <Text style={styles.headerTitle}>Cuenta Profesional</Text>
                    <Text style={styles.headerSub}>Empieza a recibir ofertas de trabajo hoy mismo.</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Nombre Completo</Text>
                        <View style={styles.inputWrapper}>
                            <User color={Colors.dark.textMuted} size={20} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Ej. Carlos Rodríguez"
                                placeholderTextColor="#666"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>
                    </View>

                    <View style={[styles.inputGroup, { zIndex: showCategories ? 100 : 1, elevation: showCategories ? 100 : 0 }]}>
                        <Text style={styles.label}>Especialidad Principal</Text>
                        <TouchableOpacity
                            style={styles.inputWrapper}
                            onPress={() => setShowCategories(!showCategories)}
                        >
                            <Wrench color={Colors.dark.textMuted} size={20} style={styles.inputIcon} />
                            <Text style={[styles.input, !category && { color: '#666' }]}>
                                {category?.label || "Selecciona tu área"}
                            </Text>
                            <ChevronDown color="#666" size={20} />
                        </TouchableOpacity>

                        {showCategories && (
                            <View style={styles.dropdown}>
                                {categories.map((cat: any) => (
                                    <TouchableOpacity
                                        key={cat.value}
                                        style={styles.dropdownItem}
                                        onPress={() => {
                                            setCategory(cat);
                                            setShowCategories(false);
                                        }}
                                    >
                                        <Text style={styles.dropdownText}>{cat.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>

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
                            {isLoading ? 'Registrando...' : 'Registrarme como Experto'}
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
    inputGroup: { gap: 8, zIndex: 1 },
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

    dropdown: {
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
        marginTop: 5,
        position: 'absolute',
        top: 80, // slightly below inputwrapper
        width: '100%',
        zIndex: 100,
        elevation: 10,
    },
    dropdownItem: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    dropdownText: {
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
