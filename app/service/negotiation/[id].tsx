import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform, Image, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../../constants/Colors';
import { ShieldCheck, Plus, Trash2, CheckCircle, DollarSign, Star, Briefcase, Zap, Droplets, Wrench, Hammer, UserCircle, ArrowLeft } from 'lucide-react-native';
import { authService } from '../../../services/authService';
import { useAuth } from '../../../context/AuthContext';

interface Milestone {
    id: string;
    description: string;
    amount: string;
    status: 'pending' | 'funded' | 'released';
}

export default function NegotiationScreen() {
    const router = useRouter();
    const { id: jobId } = useLocalSearchParams();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();

    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [paymentType, setPaymentType] = useState<'fixed' | 'milestone'>('fixed');
    const [totalBudget, setTotalBudget] = useState('0.00');
    const [milestones, setMilestones] = useState<Milestone[]>([]);

    useEffect(() => {
        const fetchJob = async () => {
            const data = await authService.getJobRequestById(jobId as string);
            if (data) {
                setJob(data);
                setTotalBudget(data.budget_min.toString());
            }
            setLoading(false);
        };
        fetchJob();
    }, [jobId]);

    const getServiceIcon = (type: string) => {
        const size = 16;
        const color = Colors.dark.textMuted;
        switch (type) {
            case 'electric': return <Zap size={size} color={color} />;
            case 'plumbing': return <Droplets size={size} color={color} />;
            case 'mechanic': return <Wrench size={size} color={color} />;
            case 'construction': return <Hammer size={size} color={color} />;
            default: return <Briefcase size={size} color={color} />;
        }
    };

    const addMilestone = () => {
        const newId = (milestones.length + 1).toString();
        setMilestones([...milestones, { id: newId, description: '', amount: '', status: 'pending' }]);
    };

    const removeMilestone = (id: string) => {
        setMilestones(milestones.filter(m => m.id !== id));
    };

    const updateMilestone = (id: string, field: keyof Milestone, value: string) => {
        setMilestones(milestones.map(m => m.id === id ? { ...m, [field]: value } : m));
    };

    const handleAction = async () => {
        const isClient = user?.id === job.clientId;

        if (isClient) {
            Alert.alert(
                "Confirmar Contrato",
                "Se procederá a retener los fondos acordados. ¿Continuar?",
                [
                    { text: "Cancelar", style: "cancel" },
                    {
                        text: "Depositar y Contratar",
                        onPress: async () => {
                            const ok = await authService.updateJobStatus(job.id, 'in_process');
                            if (ok) router.replace('/my-services');
                        }
                    }
                ]
            );
        } else {
            Alert.alert(
                "Enviar Propuesta",
                "Se enviará esta estructura de cobro al cliente para su aprobación.",
                [
                    { text: "Cancelar", style: "cancel" },
                    {
                        text: "Enviar Propuesta",
                        onPress: async () => {
                            alert("Propuesta enviada al cliente");
                            router.back();
                        }
                    }
                ]
            );
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={Colors.dark.primary} />
            </View>
        );
    }

    if (!job) {
        return (
            <View style={styles.container}>
                <Text style={{ color: '#fff', textAlign: 'center', marginTop: 100 }}>Solicitud no encontrada</Text>
            </View>
        );
    }

    const isClient = user?.id === job.clientId;
    const otherUser = isClient ? job.provider : job.client;

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {isClient ? 'Definir Contrato' : 'Proponer Contrato'}
                </Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 40) }]}>

                {/* Main Counterparty Card (The "User Card") */}
                {otherUser && (
                    <View style={styles.userSection}>
                        <View style={styles.userCard}>
                            <View style={styles.userAvatarContainer}>
                                {otherUser.image ? (
                                    <Image source={{ uri: otherUser.image }} style={styles.userAvatar} />
                                ) : (
                                    <View style={[styles.userAvatar, { backgroundColor: '#222', justifyContent: 'center', alignItems: 'center' }]}>
                                        <UserCircle size={40} color="#444" />
                                    </View>
                                )}
                                <View style={styles.onlineBadge} />
                            </View>

                            <View style={styles.userInfo}>
                                <Text style={styles.userLabel}>{isClient ? 'PROFESIONAL ASIGNADO' : 'CLIENTE INTERESADO'}</Text>
                                <Text style={styles.userName}>{otherUser.name}</Text>
                                {isClient && (
                                    <View style={styles.professionRow}>
                                        <Star size={14} color="#F1C40F" fill="#F1C40F" />
                                        <Text style={styles.ratingText}>4.8 • 24 trabajos</Text>
                                    </View>
                                )}
                            </View>

                            {isClient && (
                                <TouchableOpacity style={styles.miniProfileBtn} onPress={() => router.push(`/profile/${otherUser.id}`)}>
                                    <Text style={styles.miniProfileText}>Perfil</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                )}

                {/* Job Context - Context title and budget, integrated into flow */}
                <View style={styles.contextHeader}>
                    <View style={styles.contextRow}>
                        <View style={[styles.iconSmallBox, { backgroundColor: 'rgba(102, 252, 241, 0.1)' }]}>
                            {getServiceIcon(job.type)}
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.contextLabelText}>PARA EL SERVICIO DE:</Text>
                            <Text style={styles.contextTitle}>{job.title}</Text>
                        </View>
                    </View>
                    <View style={styles.budgetContextRow}>
                        <DollarSign size={14} color={Colors.dark.success} />
                        <Text style={styles.budgetContextText}>Presupuesto del cliente: <Text style={{ color: '#fff' }}>${job.budget_min} - ${job.budget_max}</Text></Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Estructura de Cobro</Text>
                <View style={styles.paymentSelector}>
                    <TouchableOpacity
                        style={[styles.paymentOption, paymentType === 'fixed' && styles.paymentOptionActive]}
                        onPress={() => setPaymentType('fixed')}
                    >
                        <Text style={[styles.paymentText, paymentType === 'fixed' && styles.paymentTextActive]}>Pago Único</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.paymentOption, paymentType === 'milestone' && styles.paymentOptionActive]}
                        onPress={() => setPaymentType('milestone')}
                    >
                        <Text style={[styles.paymentText, paymentType === 'milestone' && styles.paymentTextActive]}>Por Hitos / Adelantos</Text>
                    </TouchableOpacity>
                </View>

                {paymentType === 'fixed' ? (
                    <View style={styles.card}>
                        <Text style={styles.label}>{isClient ? 'Monto a Retener' : 'Monto de tu Oferta'}</Text>
                        <View style={styles.inputContainer}>
                            <DollarSign color={Colors.dark.success} size={20} />
                            <TextInput
                                style={styles.input}
                                value={totalBudget}
                                onChangeText={setTotalBudget}
                                keyboardType="numeric"
                                placeholder="0.00"
                            />
                        </View>
                        <View style={styles.infoBox}>
                            <ShieldCheck color={Colors.dark.primary} size={18} />
                            <Text style={styles.infoText}>
                                {isClient
                                    ? "El 100% será retenido en custodia. Solo se libera cuando confirmes que el trabajo está listo."
                                    : "El dinero quedará bajo custodia de Truber. Lo recibirás al completar el servicio."}
                            </Text>
                        </View>
                    </View>
                ) : (
                    <View>
                        <View style={styles.milestoneHeader}>
                            <Text style={styles.labelText}>Hitos / Adelantos de Materiales</Text>
                            <TouchableOpacity onPress={addMilestone} style={styles.addBtn}>
                                <Plus color={Colors.dark.primary} size={16} />
                                <Text style={styles.addBtnText}>Agregar Hito</Text>
                            </TouchableOpacity>
                        </View>

                        {milestones.length === 0 && (
                            <View style={styles.emptyMilestones}>
                                <Text style={styles.emptyText}>Utiliza hitos para solicitar adelantos para materiales o dividir pagos por fases.</Text>
                            </View>
                        )}

                        {milestones.map((ms, index) => (
                            <View key={ms.id} style={styles.milestoneCard}>
                                <View style={styles.msHeader}>
                                    <Text style={styles.msIndex}>Hito {index + 1}</Text>
                                    <TouchableOpacity onPress={() => removeMilestone(ms.id)}>
                                        <Trash2 color="#e74c3c" size={16} />
                                    </TouchableOpacity>
                                </View>

                                <TextInput
                                    style={styles.msInputDesc}
                                    placeholder="Descripción (ej. Adelanto para materiales)"
                                    placeholderTextColor="#666"
                                    value={ms.description}
                                    onChangeText={(t) => updateMilestone(ms.id, 'description', t)}
                                />

                                <View style={styles.inputContainer}>
                                    <DollarSign color={Colors.dark.success} size={16} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="0.00"
                                        keyboardType="numeric"
                                        value={ms.amount}
                                        onChangeText={(t) => updateMilestone(ms.id, 'amount', t)}
                                    />
                                </View>
                            </View>
                        ))}

                        <View style={styles.summaryCard}>
                            <Text style={styles.summaryLabel}>Total del Proyecto</Text>
                            <Text style={styles.summaryAmount}>
                                ${milestones.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0).toFixed(2)}
                            </Text>
                        </View>
                    </View>
                )}

                <View style={styles.fundCardLarge}>
                    <Text style={styles.fundLabelFinal}>RESUMEN GENERAL</Text>
                    <Text style={styles.fundValueFinal}>
                        ${paymentType === 'fixed' ? totalBudget : milestones.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0).toFixed(2)}
                    </Text>
                    <Text style={styles.legalTextSmall}>
                        {isClient
                            ? "Al contratar, este monto se descontará de tu saldo y quedará protegido en custodia."
                            : "Al enviar, el cliente verá tu propuesta y decidirá si la acepta y deposita los fondos."}
                    </Text>
                </View>

                <TouchableOpacity style={styles.mainActionBtn} onPress={handleAction}>
                    {isClient ? <ShieldCheck color="#000" size={20} /> : <CheckCircle color="#000" size={20} />}
                    <Text style={styles.mainActionBtnText}>
                        {isClient ? 'Depositar y Contrar' : 'Enviar Propuesta'}
                    </Text>
                </TouchableOpacity>

            </ScrollView>
        </KeyboardAvoidingView >
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    backButton: { padding: 5 },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

    content: { padding: 20 },
    sectionTitle: { color: '#888', fontSize: 12, fontWeight: 'bold', marginBottom: 15, marginTop: 10, textTransform: 'uppercase' },

    // User Card Styles
    userSection: { marginBottom: 25 },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.surface,
        padding: 16,
        borderRadius: 20,
        gap: 15,
        borderWidth: 1,
        borderColor: '#333'
    },
    userAvatarContainer: { position: 'relative' },
    userAvatar: { width: 60, height: 60, borderRadius: 30 },
    onlineBadge: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: Colors.dark.success,
        borderWidth: 2,
        borderColor: Colors.dark.surface
    },
    userInfo: { flex: 1 },
    userLabel: { color: Colors.dark.primary, fontSize: 10, fontWeight: 'bold', marginBottom: 4 },
    userName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    professionRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    ratingText: { color: '#F1C40F', fontSize: 12, fontWeight: 'bold' },
    miniProfileBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#333', borderRadius: 12 },
    miniProfileText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },

    // Context Header Styles
    contextHeader: {
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        marginBottom: 20
    },
    contextRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
    iconSmallBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    contextLabelText: { color: '#555', fontSize: 9, fontWeight: 'bold' },
    contextTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    budgetContextRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    budgetContextText: { color: '#888', fontSize: 13, fontWeight: '500' },

    paymentSelector: {
        flexDirection: 'row',
        backgroundColor: Colors.dark.surface,
        borderRadius: 12,
        padding: 4,
        marginBottom: 20,
    },
    paymentOption: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 10,
    },
    paymentOptionActive: { backgroundColor: '#333' },
    paymentText: { color: '#888', fontWeight: '600', fontSize: 13 },
    paymentTextActive: { color: '#fff', fontWeight: 'bold' },

    card: { backgroundColor: Colors.dark.surface, padding: 20, borderRadius: 16, marginBottom: 20, borderWidth: 1, borderColor: '#333' },
    label: { color: '#666', fontSize: 11, fontWeight: 'bold', marginBottom: 10, textTransform: 'uppercase' },

    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#121212', borderRadius: 12, paddingHorizontal: 15, borderWidth: 1, borderColor: '#333', height: 50 },
    input: { flex: 1, color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },

    infoBox: { flexDirection: 'row', backgroundColor: 'rgba(102, 252, 241, 0.1)', padding: 15, borderRadius: 12, marginTop: 15, gap: 10 },
    infoText: { color: Colors.dark.primary, fontSize: 12, flex: 1, lineHeight: 18 },

    milestoneHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    addBtnText: { color: Colors.dark.primary, fontWeight: '600', fontSize: 14 },
    labelText: { color: '#666', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },

    milestoneCard: { backgroundColor: Colors.dark.surface, padding: 15, borderRadius: 16, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: Colors.dark.primary, borderWidth: 1, borderColor: '#333' },
    msHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    msIndex: { color: '#666', fontSize: 12, fontWeight: '600' },
    msInputDesc: { color: '#fff', fontSize: 16, marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#333', paddingBottom: 5 },

    summaryCard: { backgroundColor: '#1a1a1a', padding: 20, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, borderWidth: 1, borderColor: '#333' },
    summaryLabel: { color: '#ccc', fontSize: 16 },
    summaryAmount: { color: '#fff', fontSize: 22, fontWeight: 'bold' },

    fundCardLarge: { backgroundColor: Colors.dark.surface, padding: 25, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: '#333', marginBottom: 30 },
    fundLabelFinal: { color: '#666', fontSize: 11, marginBottom: 10, fontWeight: 'bold' },
    fundValueFinal: { color: '#fff', fontSize: 36, fontWeight: 'bold', marginBottom: 15 },
    legalTextSmall: { color: '#555', fontSize: 11, textAlign: 'center', lineHeight: 16 },

    mainActionBtn: { backgroundColor: Colors.dark.primary, paddingVertical: 18, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 50 },
    mainActionBtnText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
    emptyMilestones: { padding: 20, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#333', borderRadius: 12, marginBottom: 20 },
    emptyText: { color: '#666', fontSize: 13, textAlign: 'center' }
});
