import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ShieldCheck, Star, Phone, MessageCircle, AlertTriangle, CheckCircle, ArrowLeft, Clock } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

export default function ServiceActiveScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();

    // Mock Data simulating a matched provider
    const serviceData = {
        provider: {
            name: "Carlos Rodríguez",
            profession: "Electricista Certificado",
            rating: 4.9,
            jobs: 142,
            image: "https://randomuser.me/api/portraits/men/32.jpg"
        },
        job: {
            amount: "65.00",
            currency: "USD",
            description: "Reparación de cableado en cocina y baño principal.",
            startTime: "10:30 AM",
            status: "ON_GOING"
        }
    };

    const handleReleasePayment = () => {
        Alert.alert(
            "¿Liberar Pago?",
            "Al confirmar, los fondos en retención se transferirán a la cuenta de Carlos. Esto es irreversible.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Sí, liberar fondos",
                    onPress: () => router.push('/service/rating') // We would create a rating screen later
                }
            ]
        );
    };

    const handleCancelService = () => {
        Alert.alert(
            "Cancelar Servicio",
            "¿Estás seguro? Cancelar ahora podría incurrir en una tarifa si el profesional ya está en camino.",
            [
                { text: "No, volver", style: "cancel" },
                {
                    text: "Sí, cancelar",
                    style: "destructive",
                    onPress: () => {
                        // Logic for cancellation/refund
                        Alert.alert("Servicio Cancelado", "Los fondos han sido devueltos a tu billetera.");
                        router.push('/');
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Servicio Activo</Text>
                <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>En Curso</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* Escrow Status Card */}
                <View style={styles.escrowCard}>
                    <View style={styles.escrowHeader}>
                        <ShieldCheck color={Colors.dark.primary} size={24} />
                        <Text style={styles.escrowTitle}>Pago en Protección</Text>
                    </View>
                    <Text style={styles.escrowAmount}>
                        {serviceData.job.currency} {serviceData.job.amount}
                    </Text>
                    <Text style={styles.escrowDesc}>
                        El dinero está retenido de forma segura. Solo se liberará al profesional cuando confirmes que el trabajo está listo.
                    </Text>
                </View>

                {/* Provider Profile */}
                <View style={styles.profileCard}>
                    <View style={styles.profileHeader}>
                        <Image source={{ uri: serviceData.provider.image }} style={styles.avatar} />
                        <View style={styles.profileInfo}>
                            <Text style={styles.providerName}>{serviceData.provider.name}</Text>
                            <Text style={styles.providerProfession}>{serviceData.provider.profession}</Text>
                            <View style={styles.ratingRow}>
                                <Star fill="#F1C40F" color="#F1C40F" size={14} />
                                <Text style={styles.ratingText}>{serviceData.provider.rating} ({serviceData.provider.jobs} trabajos)</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.contactRow}>
                        <TouchableOpacity style={styles.contactBtn}>
                            <Phone color="#fff" size={20} />
                            <Text style={styles.contactBtnText}>Llamar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.contactBtn, styles.messageBtn]}>
                            <MessageCircle color="#000" size={20} />
                            <Text style={[styles.contactBtnText, { color: '#000' }]}>Chat</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Timeline / Progress */}
                <View style={styles.progressCard}>
                    <View style={styles.progressItem}>
                        <CheckCircle color={Colors.dark.success} size={20} />
                        <Text style={styles.progressText}>Profesional asignado</Text>
                    </View>
                    <View style={styles.progressLine} />
                    <View style={styles.progressItem}>
                        <CheckCircle color={Colors.dark.success} size={20} />
                        <Text style={styles.progressText}>En camino</Text>
                    </View>
                    <View style={styles.progressLine} />
                    <View style={styles.progressItem}>
                        <Clock color={Colors.dark.primary} size={20} />
                        <Text style={[styles.progressText, { color: Colors.dark.primary }]}>Trabajo en progreso...</Text>
                    </View>
                </View>

                {/* Actions */}
                <Text style={styles.actionTitle}>Acciones</Text>

                <TouchableOpacity style={styles.releaseButton} onPress={handleReleasePayment}>
                    <ShieldCheck color="#000" size={24} />
                    <Text style={styles.releaseButtonText}>Confirmar y Liberar Pago</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelButton} onPress={handleCancelService}>
                    <Text style={styles.cancelButtonText}>Cancelar Servicio</Text>
                </TouchableOpacity>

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
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.dark.background,
    },
    backButton: {
        padding: 8,
        backgroundColor: Colors.dark.surface,
        borderRadius: 12,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(46, 204, 113, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.dark.success,
        marginRight: 6,
    },
    liveText: {
        color: Colors.dark.success,
        fontSize: 12,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
        paddingBottom: 60,
    },
    escrowCard: {
        backgroundColor: 'rgba(102, 252, 241, 0.05)',
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(102, 252, 241, 0.2)',
    },
    escrowHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    escrowTitle: {
        color: Colors.dark.primary,
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    escrowAmount: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    escrowDesc: {
        color: Colors.dark.textMuted,
        fontSize: 13,
        lineHeight: 20,
    },
    profileCard: {
        backgroundColor: Colors.dark.surface,
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
    },
    profileHeader: {
        flexDirection: 'row',
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 15,
    },
    profileInfo: {
        justifyContent: 'center',
    },
    providerName: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    providerProfession: {
        color: Colors.dark.textMuted,
        fontSize: 14,
        marginBottom: 5,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        color: '#F1C40F',
        marginLeft: 5,
        fontSize: 13,
        fontWeight: '600',
    },
    contactRow: {
        flexDirection: 'row',
        marginTop: 20,
        gap: 15,
    },
    contactBtn: {
        flex: 1,
        backgroundColor: '#333',
        paddingVertical: 12,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    messageBtn: {
        backgroundColor: '#fff',
    },
    contactBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    progressCard: {
        backgroundColor: Colors.dark.surface,
        borderRadius: 20,
        padding: 20,
        marginBottom: 30,
    },
    progressItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    progressText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
    },
    progressLine: {
        width: 2,
        height: 20,
        backgroundColor: '#333',
        marginLeft: 9, // center with icon
        marginVertical: 2,
    },
    actionTitle: {
        color: Colors.dark.textMuted,
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 15,
        marginLeft: 5,
    },
    releaseButton: {
        backgroundColor: Colors.dark.primary,
        padding: 18,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginBottom: 15,
        shadowColor: Colors.dark.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    releaseButtonText: {
        color: '#0B0C10',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelButton: {
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E74C3C',
    },
    cancelButtonText: {
        color: '#E74C3C',
        fontSize: 16,
        fontWeight: '600',
    }
});
