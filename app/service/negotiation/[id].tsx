import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform, Image, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../../constants/Colors';
import { ShieldCheck, Plus, Trash2, CheckCircle, DollarSign, Star, Briefcase, Zap, Droplets, Wrench, Hammer, UserCircle, ArrowLeft, Edit, Clock } from 'lucide-react-native';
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
    const [candidates, setCandidates] = useState<any[]>([]);
    const [loadingCandidates, setLoadingCandidates] = useState(false);

    useEffect(() => {
        const fetchJob = async () => {
            const data = await authService.getJobRequestById(jobId as string);
            if (data) {
                setJob(data);
                if (data.budget_final) setTotalBudget(data.budget_final.toString());
                else setTotalBudget(data.budget_min.toString());

                if (data.milestones && data.milestones.length > 0) {
                    setMilestones(data.milestones);
                    setPaymentType('milestone');
                } else if (data.budget_final) {
                    setPaymentType('fixed');
                }
            }
            setLoading(false);
        };
        fetchJob();
    }, [jobId]);

    useEffect(() => {
        const isClient = user?.id === job?.clientId;
        if (job && isClient && !job.providerId && job.candidates && job.candidates.length > 0) {
            setLoadingCandidates(true);
            Promise.all(job.candidates.map((id: string) => authService.getProviderById(id)))
                .then(profiles => {
                    setCandidates(profiles.filter(p => p !== null));
                })
                .finally(() => setLoadingCandidates(false));
        }
    }, [job, user]);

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

    const handleDelete = async () => {
        Alert.alert(
            "Eliminar Solicitud",
            "¿Estás seguro de que quieres eliminar esta solicitud? Esta acción no se puede deshacer.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: async () => {
                        const ok = await authService.deleteJobRequest(job.id);
                        if (ok) {
                            router.replace('/my-services');
                        } else {
                            alert("No se pudo eliminar la solicitud");
                        }
                    }
                }
            ]
        );
    };

    const handleAction = async () => {
        const isClient = user?.id === job.clientId;

        if (isClient) {
            // Client accepting the proposal
            router.push('/payment/checkout');
        } else {
            // Provider Logic
            if (job.providerId) {
                // Sending negotiation proposal
                const amount = paymentType === 'fixed'
                    ? parseFloat(totalBudget)
                    : milestones.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);

                const payload = {
                    milestones: paymentType === 'milestone' ? milestones : [],
                    budget_final: amount,
                    proposal_status: 'sent'
                };

                const success = await authService.sendProposal(job.id, payload);
                if (success) {
                    alert("Propuesta enviada al cliente. Esperando aprobación.");
                    // Refresh
                    const data = await authService.getJobRequestById(job.id);
                    setJob(data);
                } else {
                    alert("Error al enviar propuesta");
                }
            } else {
                // Apply to open request
                const success = await authService.applyToJob(job.id, user.id);
                if (success) {
                    alert("¡Propuesta enviada! El cliente verá tu perfil.");
                    router.replace('/my-services');
                } else {
                    alert("Ya aplicaste o hubo un error.");
                }
            }
        }
    };

    const handleAssignCandidate = async (providerId: string) => {
        const success = await authService.assignProvider(job.id, providerId);
        if (success) {
            alert("Profesional seleccionado. Ahora pueden negociar el contrato.");
            // Refresh
            const data = await authService.getJobRequestById(job.id);
            setJob(data);
        } else {
            alert("Error al asignar profesional");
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
                    {!job.providerId ? 'Detalles del Anuncio' : (isClient ? 'Definir Contrato' : 'Proponer Contrato')}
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

                    {/* Job Images - Evidence of the issue */}
                    {job.images && job.images.length > 0 && (
                        <View style={styles.imagesSection}>
                            <Text style={[styles.sectionTitle, { marginTop: 15, marginBottom: 10 }]}>Evidencia del Problema</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScroll}>
                                {job.images.map((img: string, idx: number) => (
                                    <Image key={idx} source={{ uri: img }} style={styles.jobImage} />
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* Detailed Description */}
                    <View style={styles.descriptionSection}>
                        <Text style={styles.sectionTitle}>Descripción del Problema</Text>
                        <Text style={styles.descriptionText}>{job.description}</Text>
                    </View>
                </View>

                {(job.providerId || !isClient) ? (
                    <>
                        <Text style={styles.sectionTitle}>Estructura de Cobro</Text>

                        {/* Status Banners */}
                        {job.proposal_status === 'sent' && !isClient && (
                            <View style={[styles.infoBox, { backgroundColor: 'rgba(241, 196, 15, 0.1)', marginBottom: 20 }]}>
                                <Clock color="#F1C40F" size={20} />
                                <Text style={[styles.infoText, { color: '#F1C40F' }]}>
                                    Propuesta enviada. Esperando respuesta del cliente.
                                </Text>
                            </View>
                        )}

                        {job.proposal_status === 'none' && isClient && job.providerId && (
                            <View style={[styles.infoBox, { backgroundColor: 'rgba(241, 196, 15, 0.1)', marginBottom: 20 }]}>
                                <Clock color="#F1C40F" size={20} />
                                <Text style={[styles.infoText, { color: '#F1C40F' }]}>
                                    Esperando que el profesional envíe su propuesta económica...
                                </Text>
                            </View>
                        )}

                        <View style={styles.paymentSelector}>
                            <TouchableOpacity
                                style={[styles.paymentOption, paymentType === 'fixed' && styles.paymentOptionActive]}
                                onPress={() => setPaymentType('fixed')}
                                disabled={isClient || (job.providerId && job.proposal_status === 'sent')}
                            >
                                <Text style={[styles.paymentText, paymentType === 'fixed' && styles.paymentTextActive]}>Pago Único</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.paymentOption, paymentType === 'milestone' && styles.paymentOptionActive]}
                                onPress={() => setPaymentType('milestone')}
                                disabled={isClient || (job.providerId && job.proposal_status === 'sent')}
                            >
                                <Text style={[styles.paymentText, paymentType === 'milestone' && styles.paymentTextActive]}>Por Hitos / Adelantos</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <View style={styles.waitingCard}>
                        {job.candidates && job.candidates.length > 0 ? (
                            <View style={{ width: '100%' }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, justifyContent: 'center' }}>
                                    <UserCircle color={Colors.dark.primary} size={24} />
                                    <Text style={[styles.sectionTitle, { marginBottom: 0, marginLeft: 10 }]}>Profesionales Interesados</Text>
                                </View>
                                {loadingCandidates ? (
                                    <ActivityIndicator color={Colors.dark.primary} />
                                ) : (
                                    candidates.map((cand) => (
                                        <View key={cand.id} style={styles.candidateRow}>
                                            <Image source={{ uri: cand.image }} style={styles.candidateAvatar} />
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.candidateName}>{cand.name}</Text>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                                    <Star size={12} color="#F1C40F" />
                                                    <Text style={styles.candidateRating}>{cand.rating} ({cand.jobs} trabajos)</Text>
                                                </View>
                                            </View>
                                            <TouchableOpacity
                                                style={styles.assignBtn}
                                                onPress={() => handleAssignCandidate(cand.id)}
                                            >
                                                <Text style={styles.assignBtnText}>Negociar</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ))
                                )}
                            </View>
                        ) : (
                            <>
                                <Clock color={Colors.dark.primary} size={28} />
                                <Text style={styles.waitingText}>Esperando que profesionales vean tu anuncio y envíen propuestas...</Text>
                            </>
                        )}
                    </View>
                )}

                {paymentType === 'fixed' ? (
                    <View style={styles.card}>
                        <Text style={styles.label}>{isClient ? (job.providerId ? 'Monto a Retener' : 'Presupuesto de Referencia') : 'Monto de tu Oferta'}</Text>
                        <View style={[styles.inputContainer, (isClient || (job.providerId && job.proposal_status === 'sent')) && styles.inputContainerReadOnly]}>
                            <DollarSign color={Colors.dark.success} size={20} />
                            <TextInput
                                style={[styles.input, (isClient || (job.providerId && job.proposal_status === 'sent')) && styles.inputReadOnly]}
                                value={totalBudget}
                                onChangeText={setTotalBudget}
                                keyboardType="numeric"
                                placeholder="0.00"
                                editable={!isClient && !(job.providerId && job.proposal_status === 'sent')}
                            />
                        </View>
                        <View style={styles.infoBox}>
                            <ShieldCheck color={Colors.dark.primary} size={18} />
                            <Text style={styles.infoText}>
                                {isClient
                                    ? "El 100% será retenido en custodia cuando el contrato sea aceptado. Solo se libera cuando confirmes que el trabajo está listo o si entra en proceso de devolución."
                                    : "El dinero quedará bajo custodia de Truber. Lo recibirás al completar el servicio."}
                            </Text>
                        </View>
                    </View>
                ) : (
                    <View>
                        <View style={styles.milestoneHeader}>
                            <Text style={styles.labelText}>Hitos / Adelantos de Materiales</Text>
                            {!isClient && job.proposal_status !== 'sent' && (
                                <TouchableOpacity onPress={addMilestone} style={styles.addBtn}>
                                    <Plus color={Colors.dark.primary} size={16} />
                                    <Text style={styles.addBtnText}>Agregar Hito</Text>
                                </TouchableOpacity>
                            )}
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
                                    {!isClient && job.proposal_status !== 'sent' && (
                                        <TouchableOpacity onPress={() => removeMilestone(ms.id)}>
                                            <Trash2 color="#e74c3c" size={16} />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                <TextInput
                                    style={styles.msInputDesc}
                                    placeholder="Descripción (ej. Adelanto para materiales)"
                                    placeholderTextColor="#666"
                                    value={ms.description}
                                    onChangeText={(t) => updateMilestone(ms.id, 'description', t)}
                                    editable={!isClient && job.proposal_status !== 'sent'}
                                />

                                <View style={styles.inputContainer}>
                                    <DollarSign color={Colors.dark.success} size={16} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="0.00"
                                        keyboardType="numeric"
                                        value={ms.amount}
                                        onChangeText={(t) => updateMilestone(ms.id, 'amount', t)}
                                        editable={!isClient && job.proposal_status !== 'sent'}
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

                {(job.providerId || !isClient) && (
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
                )}

                {/* ACTION BUTTONS LOGIC */}

                {/* 1. Job In Process */}
                {job.status === 'in_process' && (
                    <View>
                        {isClient ? (
                            <TouchableOpacity style={[styles.mainActionBtn, { backgroundColor: Colors.dark.success }]} onPress={() => alert("Flow completado (demo)")}>
                                <CheckCircle color="#000" size={20} />
                                <Text style={styles.mainActionBtnText}>Marcar como Completado</Text>
                            </TouchableOpacity>
                        ) : (
                            <View style={[styles.infoBox, { justifyContent: 'center', marginBottom: 20 }]}>
                                <Text style={[styles.infoText, { textAlign: 'center', fontSize: 16 }]}>Trabajo en curso</Text>
                            </View>
                        )}
                        <TouchableOpacity style={[styles.mainActionBtn, { backgroundColor: '#333', marginTop: 10 }]}>
                            <ShieldCheck color="#fff" size={20} />
                            <Text style={[styles.mainActionBtnText, { color: '#fff' }]}>Reportar Problema / Disputa</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* 2. Negotiation Phase (pending + providerId) */}
                {job.status === 'pending' && job.providerId && (
                    <>
                        {isClient ? (
                            job.proposal_status === 'sent' ? (
                                <TouchableOpacity style={styles.mainActionBtn} onPress={handleAction}>
                                    <CheckCircle color="#000" size={20} />
                                    <Text style={styles.mainActionBtnText}>Aceptar y Depositar</Text>
                                </TouchableOpacity>
                            ) : (
                                <View style={[styles.mainActionBtn, { backgroundColor: '#333' }]}>
                                    <Clock color="#888" size={20} />
                                    <Text style={[styles.mainActionBtnText, { color: '#888' }]}>Esperando Propuesta...</Text>
                                </View>
                            )
                        ) : (
                            // Provider
                            job.proposal_status !== 'sent' ? (
                                <TouchableOpacity style={styles.mainActionBtn} onPress={handleAction}>
                                    <Zap color="#000" size={20} />
                                    <Text style={styles.mainActionBtnText}>Enviar Propuesta de Trabajo</Text>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity style={[styles.mainActionBtn, { backgroundColor: '#333' }]} disabled>
                                    <CheckCircle color="#888" size={20} />
                                    <Text style={[styles.mainActionBtnText, { color: '#888' }]}>Propuesta Enviada</Text>
                                </TouchableOpacity>
                            )
                        )}
                    </>
                )}

                {/* 3. Open Request (pending + no provider) */}
                {job.status === 'pending' && !job.providerId && !isClient && (
                    <TouchableOpacity style={styles.mainActionBtn} onPress={handleAction}>
                        <Zap color="#000" size={20} />
                        <Text style={styles.mainActionBtnText}>Aplicar al Trabajo</Text>
                    </TouchableOpacity>
                )}

                {isClient && !job.providerId && (
                    <View style={styles.clientActionRow}>
                        <TouchableOpacity
                            style={[styles.mainActionBtn, { flex: 1, backgroundColor: '#333' }]}
                            onPress={() => router.push({
                                pathname: '/request',
                                params: { jobId: job.id, mode: 'edit' }
                            })}
                        >
                            <Edit size={20} color="#fff" />
                            <Text style={[styles.mainActionBtnText, { color: '#fff' }]}>Editar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.mainActionBtn, { flex: 1, backgroundColor: 'rgba(231, 76, 60, 0.1)', borderColor: 'rgba(231, 76, 60, 0.2)', borderWidth: 1 }]}
                            onPress={handleDelete}
                        >
                            <Trash2 size={20} color="#e74c3c" />
                            <Text style={[styles.mainActionBtnText, { color: '#e74c3c' }]}>Eliminar</Text>
                        </TouchableOpacity>
                    </View>
                )}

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
    inputContainerReadOnly: {
        backgroundColor: '#0a0a0a',
        borderColor: '#1a1a1a',
    },
    input: { flex: 1, color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
    inputReadOnly: {
        color: '#888',
    },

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
    emptyText: { color: '#666', fontSize: 13, textAlign: 'center' },
    imagesSection: {
        marginTop: 5,
    },
    imagesScroll: {
        flexDirection: 'row',
    },
    jobImage: {
        width: 120,
        height: 90,
        borderRadius: 12,
        marginRight: 10,
        backgroundColor: '#222',
        borderWidth: 1,
        borderColor: '#333',
    },
    descriptionSection: {
        marginTop: 20,
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 15,
        borderRadius: 16,
    },
    descriptionText: {
        color: '#ccc',
        fontSize: 15,
        lineHeight: 22,
    },
    waitingCard: {
        backgroundColor: '#111',
        padding: 25,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#222',
        borderStyle: 'dashed',
        gap: 12,
        marginVertical: 20,
    },
    waitingText: {
        color: '#666',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    clientActionRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 30,
    },
    candidateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        marginBottom: 10,
        width: '100%'
    },
    candidateAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
    candidateName: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
    candidateRating: { color: '#888', fontSize: 12 },
    assignBtn: {
        backgroundColor: Colors.dark.primary,
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
    },
    assignBtnText: { color: '#000', fontWeight: 'bold', fontSize: 12 }
});
