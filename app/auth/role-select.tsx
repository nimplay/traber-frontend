import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, User, Briefcase, CheckCircle2 } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function RoleSelectScreen() {
    const router = useRouter();
    const [selectedRole, setSelectedRole] = useState<'client' | 'provider' | null>(null);

    const handleContinue = () => {
        if (!selectedRole) return;
        if (selectedRole === 'client') {
            router.push('/auth/register-client');
        } else {
            router.push('/auth/register-provider');
        }
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <ArrowLeft color="#fff" size={24} />
            </TouchableOpacity>

            <View style={styles.header}>
                <Text style={styles.title}>¿Cómo quieres usar Truber?</Text>
                <Text style={styles.subtitle}>Elige el tipo de cuenta que mejor se adapte a ti.</Text>
            </View>

            <View style={styles.rolesContainer}>
                {/* Client Option */}
                <TouchableOpacity
                    style={[styles.roleCard, selectedRole === 'client' && styles.roleCardSelected]}
                    onPress={() => setSelectedRole('client')}
                    activeOpacity={0.9}
                >
                    <View style={[styles.iconBox, selectedRole === 'client' && styles.iconBoxSelected]}>
                        <User color={selectedRole === 'client' ? '#000' : Colors.dark.textMuted} size={32} />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={[styles.roleTitle, selectedRole === 'client' && { color: Colors.dark.primary }]}>
                            Soy Cliente
                        </Text>
                        <Text style={styles.roleDesc}>
                            Quiero contratar servicios de profesionales para reparaciones o proyectos.
                        </Text>
                    </View>
                    {selectedRole === 'client' && (
                        <View style={styles.checkIcon}>
                            <CheckCircle2 color={Colors.dark.primary} size={24} fill="rgba(0,0,0,0.2)" />
                        </View>
                    )}
                </TouchableOpacity>

                {/* Provider Option */}
                <TouchableOpacity
                    style={[styles.roleCard, selectedRole === 'provider' && styles.roleCardSelected]}
                    onPress={() => setSelectedRole('provider')}
                    activeOpacity={0.9}
                >
                    <View style={[styles.iconBox, selectedRole === 'provider' && styles.iconBoxSelected]}>
                        <Briefcase color={selectedRole === 'provider' ? '#000' : Colors.dark.textMuted} size={32} />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={[styles.roleTitle, selectedRole === 'provider' && { color: Colors.dark.primary }]}>
                            Soy Profesional
                        </Text>
                        <Text style={styles.roleDesc}>
                            Soy experto en mi área y quiero ofrecer mis servicios para ganar dinero.
                        </Text>
                    </View>
                    {selectedRole === 'provider' && (
                        <View style={styles.checkIcon}>
                            <CheckCircle2 color={Colors.dark.primary} size={24} fill="rgba(0,0,0,0.2)" />
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.continueButton, !selectedRole && styles.continueButtonDisabled]}
                    onPress={handleContinue}
                    disabled={!selectedRole}
                >
                    <Text style={[styles.continueText, !selectedRole && styles.continueTextDisabled]}>Continuar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
        padding: 20,
        paddingTop: 60,
    },
    backButton: {
        marginBottom: 30,
    },
    header: {
        marginBottom: 40,
    },
    title: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subtitle: {
        color: Colors.dark.textMuted,
        fontSize: 16,
        lineHeight: 24,
    },
    rolesContainer: {
        gap: 20,
    },
    roleCard: {
        backgroundColor: Colors.dark.surface,
        borderRadius: 20,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    roleCardSelected: {
        borderColor: Colors.dark.primary,
        backgroundColor: 'rgba(102, 252, 241, 0.05)',
    },
    iconBox: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    iconBoxSelected: {
        backgroundColor: Colors.dark.primary,
    },
    textContainer: {
        flex: 1,
    },
    roleTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    roleDesc: {
        color: Colors.dark.textMuted,
        fontSize: 13,
        lineHeight: 18,
    },
    checkIcon: {
        position: 'absolute',
        top: 15,
        right: 15,
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 20,
    },
    continueButton: {
        backgroundColor: Colors.dark.primary,
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
    },
    continueButtonDisabled: {
        backgroundColor: '#333',
    },
    continueText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    continueTextDisabled: {
        color: '#666',
    },
});
