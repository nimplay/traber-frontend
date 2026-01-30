import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Clock, CheckCircle, XCircle, MapPin, DollarSign, User, Activity, Zap, Droplets, Wrench, Hammer, UserCircle, Trash2, Edit, Eye } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MyServicesScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'applications' | 'active' | 'history'>('active');
    const [viewMode, setViewMode] = useState<'client' | 'provider'>('client'); // 'client' = My Requests, 'provider' = My Work

    const fetchRequests = async () => {
        if (!user) return;
        const data = await authService.getUserRequests(user.id);
        setRequests(data);
        setLoading(false);
        setRefreshing(false);
    };

    useEffect(() => {
        if (user?.role === 'provider') {
            setViewMode('provider');
            setActiveTab('applications');
        } else {
            setViewMode('client');
            setActiveTab('active');
        }
        fetchRequests();
    }, [user]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchRequests();
    };

    const handleAccept = async (jobId: string) => {
        if (!user) return activeTab === 'applications' ? null : null; // Safety
        const ok = await authService.acceptJob(jobId, user.id);
        if (ok) fetchRequests();
        else alert("No se pudo aceptar el trabajo");
    };

    const handleReject = async (jobId: string) => {
        const ok = await authService.updateJobStatus(jobId, 'rejected');
        if (ok) fetchRequests();
        else alert("No se pudo rechazar el trabajo");
    };

    const handleDelete = async (jobId: string) => {
        Alert.alert(
            "Eliminar Solicitud",
            "¿Estás seguro de que quieres eliminar esta solicitud? Esta acción no se puede deshacer.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: async () => {
                        const ok = await authService.deleteJobRequest(jobId);
                        if (ok) fetchRequests();
                        else alert("No se pudo eliminar la solicitud");
                    }
                }
            ]
        );
    };

    const getStatusInfo = (status: string, item: any) => {
        if (viewMode === 'provider' && activeTab === 'applications') {
            if (item.providerId && item.providerId !== user?.id) {
                return { label: 'Ocupado / Rechazado', color: '#e74c3c', icon: XCircle };
            }
            return { label: 'Aplicado', color: '#f1c40f', icon: Clock };
        }

        switch (status) {
            case 'pending': return { label: 'Pendiente', color: '#f1c40f', icon: Clock };
            case 'accepted': return { label: 'Aceptado', color: Colors.dark.success, icon: CheckCircle };
            case 'in_process': return { label: 'En Proceso', color: Colors.dark.primary, icon: Activity };
            case 'completed': return { label: 'Completado', color: '#2ecc71', icon: CheckCircle };
            case 'rejected':
            case 'cancelled': return { label: status === 'rejected' ? 'Rechazado' : 'Cancelado', color: '#e74c3c', icon: XCircle };
            default: return { label: status, color: '#888', icon: Clock };
        }
    };

    const getServiceIcon = (type: string) => {
        switch (type) {
            case 'electric': return { icon: Zap, color: '#f1c40f' };
            case 'plumbing': return { icon: Droplets, color: '#3498db' };
            case 'mechanic': return { icon: Wrench, color: '#e74c3c' };
            case 'construction': return { icon: Hammer, color: '#e67e22' };
            case 'carpentry': return { icon: Hammer, color: '#8e44ad' };
            case 'cleaning': return { icon: Activity, color: '#2ecc71' };
            case 'painting': return { icon: Zap, color: '#1abc9c' };
            default: return { icon: User, color: '#95a5a6' };
        }
    };

    const filteredRequests = requests.filter(req => {
        const isHistory = ['completed', 'cancelled', 'rejected'].includes(req.status);

        if (viewMode === 'provider') {
            // Provider Mode Logic
            if (activeTab === 'applications') {
                const isCandidate = req.candidates && req.candidates.includes(user?.id);
                const isMyJob = req.providerId === user?.id;
                return isCandidate && !isMyJob;
            } else if (activeTab === 'active') {
                return req.providerId === user?.id && !isHistory;
            } else { // history
                return req.providerId === user?.id && isHistory;
            }
        } else {
            // Client Mode Logic
            // Must check clientId to only show MY created requests
            if (req.clientId !== user?.id) return false;
            return activeTab === 'active' ? !isHistory : isHistory;
        }
    });

    const renderItem = ({ item }: { item: any }) => {
        const { label, color, icon: StatusIcon } = getStatusInfo(item.status, item);
        const { icon: ServiceIcon, color: serviceColor } = getServiceIcon(item.type);
        const isMyCreatedReq = item.clientId === user?.id; // I am the client
        const isMyProviderJob = item.providerId === user?.id; // I am the provider
        const isMyApplication = viewMode === 'provider' && activeTab === 'applications';

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => {
                    router.push(`/service/negotiation/${item.id}`);
                }}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.titleWithIcon}>
                        <View style={[styles.serviceIconContainer, { backgroundColor: serviceColor + '20' }]}>
                            <ServiceIcon size={16} color={serviceColor} />
                        </View>
                        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: color + '20' }]}>
                        <StatusIcon size={12} color={color} />
                        <Text style={[styles.statusText, { color }]}>{label}</Text>
                    </View>
                </View>

                {item.description && (
                    <Text style={styles.cardDescription} numberOfLines={2}>
                        {item.description}
                    </Text>
                )}

                <View style={styles.cardFooter}>
                    <View style={styles.infoRow}>
                        <MapPin size={14} color="#888" />
                        <Text style={styles.infoText}>{item.request_type === 'open' ? 'Abierto' : 'Directo'}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <DollarSign size={14} color={Colors.dark.success} />
                        <Text style={styles.amountText}>${item.budget_min}</Text>
                    </View>
                </View>

                {/* Action Row */}
                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.detailsBtn]}
                        onPress={(e) => {
                            e.stopPropagation();
                            router.push(`/service/negotiation/${item.id}`);
                        }}
                    >
                        <Eye size={16} color="#fff" />
                        <Text style={styles.detailsBtnText}>Ver Detalles</Text>
                    </TouchableOpacity>

                    {/* Show Delete only if I am the CLIENT (Created it) and it's active */}
                    {isMyCreatedReq && activeTab === 'active' && (
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.rejectBtn]}
                            onPress={(e) => {
                                e.stopPropagation();
                                handleDelete(item.id);
                            }}
                        >
                            <Trash2 size={16} color="#e74c3c" />
                            <Text style={styles.rejectBtnText}>Eliminar</Text>
                        </TouchableOpacity>
                    )}

                    {/* Show Edit only if I am the CLIENT (Created it) and it's active */}
                    {isMyCreatedReq && activeTab === 'active' && (
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.editBtn]}
                            onPress={(e) => {
                                e.stopPropagation();
                                router.push({
                                    pathname: '/request',
                                    params: { jobId: item.id, mode: 'edit' }
                                });
                            }}
                        >
                            <Edit size={16} color="#fff" />
                            <Text style={styles.editBtnText}>Editar</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Mis Servicios</Text>
            </View>

            {/* Role Switcher for Providers */}
            {user?.role === 'provider' && (
                <View style={styles.roleSwitcher}>
                    <TouchableOpacity
                        style={[styles.roleBtn, viewMode === 'provider' && styles.roleBtnActive]}
                        onPress={() => { setViewMode('provider'); setActiveTab('applications'); }}
                    >
                        <Text style={[styles.roleBtnText, viewMode === 'provider' && styles.roleBtnTextActive]}>Soy Trabajador</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.roleBtn, viewMode === 'client' && styles.roleBtnActive]}
                        onPress={() => { setViewMode('client'); setActiveTab('active'); }}
                    >
                        <Text style={[styles.roleBtnText, viewMode === 'client' && styles.roleBtnTextActive]}>Soy Cliente</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                {viewMode === 'provider' && (
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'applications' && styles.activeTab]}
                        onPress={() => setActiveTab('applications')}
                    >
                        <Text style={[styles.tabText, activeTab === 'applications' && styles.activeTabText]}>Aplicaciones</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'active' && styles.activeTab]}
                    onPress={() => setActiveTab('active')}
                >
                    <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>
                        {viewMode === 'provider' ? 'Mis Trabajos' : 'En Curso'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'history' && styles.activeTab]}
                    onPress={() => setActiveTab('history')}
                >
                    <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>Historial</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.dark.primary} />
                </View>
            ) : (
                <FlatList
                    data={filteredRequests}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>
                                {activeTab === 'active' ? 'No tienes servicios activos' : 'Historial vacío'}
                            </Text>
                            {activeTab === 'active' && user?.role === 'client' && (
                                <TouchableOpacity
                                    style={styles.createBtn}
                                    onPress={() => router.push('/request')}
                                >
                                    <Text style={styles.createBtnText}>Crear Nueva Solicitud</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backButton: { padding: 8, backgroundColor: Colors.dark.surface, borderRadius: 12 },
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginLeft: 15 },

    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    tab: {
        flex: 1,
        paddingBottom: 15,
        borderBottomWidth: 2,
        borderBottomColor: '#333',
        alignItems: 'center',
    },
    activeTab: {
        borderBottomColor: Colors.dark.primary,
    },
    tabText: {
        color: Colors.dark.textMuted,
        fontWeight: '600',
        fontSize: 16,
    },
    activeTabText: {
        color: '#fff',
        fontWeight: 'bold',
    },

    listContent: { padding: 20 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: {
        backgroundColor: Colors.dark.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#333',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    cardTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 10,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    cardDescription: {
        color: '#aaa',
        fontSize: 13,
        lineHeight: 18,
        marginBottom: 15,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#222',
        paddingTop: 12,
    },
    titleWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 10,
        gap: 10,
    },
    serviceIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    providerInfoRow: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    avatarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    providerAvatar: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.dark.primary,
    },
    providerNameText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        maxWidth: 100,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    infoText: {
        color: '#888',
        fontSize: 11,
    },
    amountText: {
        color: Colors.dark.success,
        fontSize: 12,
        fontWeight: 'bold',
    },
    takenIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 12,
        backgroundColor: 'rgba(46, 204, 113, 0.1)',
        padding: 8,
        borderRadius: 8,
    },
    takenText: {
        color: Colors.dark.success,
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyContainer: {
        marginTop: 100,
        alignItems: 'center',
    },
    emptyText: {
        color: '#666',
        fontSize: 16,
        marginBottom: 20,
    },
    createBtn: {
        backgroundColor: Colors.dark.primary,
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 12,
    },
    createBtnText: {
        color: '#000',
        fontWeight: 'bold',
    },
    actionRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#222',
        paddingTop: 15,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 10,
        gap: 6,
    },
    rejectBtn: {
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(231, 76, 60, 0.2)',
    },
    acceptBtn: {
        backgroundColor: Colors.dark.primary,
    },
    detailsBtn: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: '#444',
    },
    editBtn: {
        backgroundColor: 'rgba(102, 252, 241, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(102, 252, 241, 0.2)',
    },
    rejectBtnText: {
        color: '#e74c3c',
        fontSize: 13,
        fontWeight: 'bold',
    },
    acceptBtnText: {
        color: '#000',
        fontSize: 13,
        fontWeight: 'bold',
    },
    detailsBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
    },
    editBtnText: {
        color: Colors.dark.primary,
        fontSize: 13,
        fontWeight: 'bold',
    },
    roleSwitcher: {
        flexDirection: 'row',
        backgroundColor: '#1E1E1E',
        marginHorizontal: 20,
        marginBottom: 15,
        borderRadius: 12,
        padding: 4,
        borderWidth: 1,
        borderColor: '#333'
    },
    roleBtn: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 10,
    },
    roleBtnActive: {
        backgroundColor: '#333',
    },
    roleBtnText: {
        color: '#666',
        fontWeight: '600',
        fontSize: 13,
    },
    roleBtnTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    }
});
