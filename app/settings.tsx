import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { ArrowLeft, Moon, Sun, CreditCard, Bell, Shield, CircleHelp, ChevronRight, LogOut } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';

export default function SettingsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { logout } = useAuth();

    const [isDarkMode, setIsDarkMode] = useState(true);
    const [notifications, setNotifications] = useState(true);

    const handleLogout = () => {
        Alert.alert(
            "Cerrar Sesión",
            "¿Estás seguro de que deseas salir?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Sí, salir", onPress: logout, style: 'destructive' }
            ]
        );
    };

    const SettingItem = ({ icon: Icon, title, value, onValueChange, type = 'toggle', onPress }: any) => (
        <TouchableOpacity
            style={styles.settingItem}
            onPress={onPress}
            disabled={type === 'toggle'}
        >
            <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: type === 'danger' ? 'rgba(231, 76, 60, 0.1)' : 'rgba(102, 252, 241, 0.1)' }]}>
                    <Icon color={type === 'danger' ? '#e74c3c' : Colors.dark.primary} size={20} />
                </View>
                <Text style={[styles.settingTitle, type === 'danger' && { color: '#e74c3c' }]}>{title}</Text>
            </View>
            {type === 'toggle' ? (
                <Switch
                    value={value}
                    onValueChange={onValueChange}
                    trackColor={{ false: '#333', true: Colors.dark.secondary }}
                    thumbColor={value ? Colors.dark.primary : '#888'}
                />
            ) : (
                <ChevronRight color="#444" size={20} />
            )}
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Configuración</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>Apariencia</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon={isDarkMode ? Moon : Sun}
                        title="Modo Oscuro"
                        value={isDarkMode}
                        onValueChange={setIsDarkMode}
                    />
                </View>

                <Text style={styles.sectionTitle}>Cuenta y Pagos</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon={CreditCard}
                        title="Métodos de Pago"
                        type="link"
                        onPress={() => Alert.alert("Próximamente", "Funcionalidad de pagos en desarrollo")}
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon={Shield}
                        title="Seguridad y Privacidad"
                        type="link"
                        onPress={() => { }}
                    />
                </View>

                <Text style={styles.sectionTitle}>Preferencias</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon={Bell}
                        title="Notificaciones"
                        value={notifications}
                        onValueChange={setNotifications}
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon={CircleHelp}
                        title="Ayuda y Soporte"
                        type="link"
                        onPress={() => { }}
                    />
                </View>

                <Text style={styles.sectionTitle}>Sesión</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon={LogOut}
                        title="Cerrar Sesión"
                        type="danger"
                        onPress={handleLogout}
                    />
                </View>

                <View style={styles.footer}>
                    <Text style={styles.version}>Truber v1.0.0</Text>
                    <Text style={styles.madeWith}>Hecho con ❤️ en Venezuela</Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
    },
    sectionTitle: {
        color: Colors.dark.textMuted,
        fontSize: 13,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 10,
        marginTop: 20,
        marginLeft: 5,
    },
    card: {
        backgroundColor: Colors.dark.surface,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#333',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    settingTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#333',
        marginHorizontal: 15,
    },
    footer: {
        marginTop: 40,
        alignItems: 'center',
        gap: 5,
    },
    version: {
        color: '#444',
        fontSize: 12,
        fontWeight: '600',
    },
    madeWith: {
        color: '#333',
        fontSize: 11,
    }
});
