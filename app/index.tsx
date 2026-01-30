import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, ActivityIndicator, Platform, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Colors } from '../constants/Colors';
import { Zap, Wrench, Hammer, Droplets, LucideIcon, ChevronDown, History, LogOut, User, PlusCircle, List, Menu, X, Settings, Edit, UserCircle, Activity } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import NativeMap from '../components/NativeMap';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

interface Category {
    id: string;
    name: string;
    icon: LucideIcon;
    color: string;
}

const ICON_MAP: Record<string, LucideIcon> = {
    'electric': Zap,
    'plumbing': Droplets,
    'mechanic': Wrench,
    'construction': Hammer,
    'carpentry': Hammer,
    'cleaning': Activity, // Using Activity as fallback if Sparkles not imported
    'painting': Edit,
    'all': User
};

const COLOR_MAP: Record<string, string> = {
    'electric': '#f1c40f',
    'plumbing': '#3498db',
    'mechanic': '#e74c3c',
    'construction': '#e67e22',
    'carpentry': '#8e44ad',
    'cleaning': '#2ecc71',
    'painting': '#1abc9c',
    'all': '#95a5a6'
};

export default function HomeScreen() {
    const router = useRouter();
    const { user, logout, loading: authLoading } = useAuth();
    const insets = useSafeAreaInsets();
    const mapRef = useRef<any>(null);
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [mapLoading, setMapLoading] = useState(true);
    const [services, setServices] = useState<Category[]>([]);
    const [selectedService, setSelectedService] = useState<Category>({ id: 'all', name: 'Todos los Servicios', icon: User, color: '#95a5a6' });
    const [isSelectorOpen, setSelectorOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [mapMode, setMapMode] = useState<'providers' | 'requests'>(user?.role === 'provider' ? 'requests' : 'providers');
    const [pendingRequests, setPendingRequests] = useState<any[]>([]);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const fetched = await authService.getServices();
                const mapped: Category[] = [
                    { id: 'all', name: 'Todos los Servicios', icon: User, color: '#95a5a6' },
                    ...fetched.map((s: any) => ({
                        id: s.slug,
                        name: s.name,
                        icon: ICON_MAP[s.slug] || Wrench,
                        color: COLOR_MAP[s.slug] || '#34495e'
                    }))
                ];
                setServices(mapped);
            } catch (error) {
                console.error("Error fetching services", error);
            }
        };
        fetchServices();
    }, []);

    useEffect(() => {
        if (!authLoading && !user) {
            router.replace('/welcome');
        } else if (user) {
            // Ensure providers start in 'requests' mode to see jobs immediately
            if (user.role === 'provider' && mapMode === 'providers') {
                setMapMode('requests');
            } else if (user.role === 'client' && mapMode === 'requests') {
                // Clients usually want to see providers
                setMapMode('providers');
            }
        }
    }, [user, authLoading]);

    useEffect(() => {
        (async () => {
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setMapLoading(false);
                    return;
                }
                let loc = await Location.getCurrentPositionAsync({});
                setLocation(loc);

                if (mapRef.current && loc && Platform.OS !== 'web') {
                    // @ts-ignore
                    mapRef.current?.animateToRegion({
                        latitude: loc.coords.latitude,
                        longitude: loc.coords.longitude,
                        latitudeDelta: 0.015,
                        longitudeDelta: 0.015,
                    }, 1000);
                }
            } catch (error) {
                console.warn(error);
            } finally {
                setMapLoading(false);
            }
        })();
    }, []);

    useEffect(() => {
        const checkRequests = async () => {
            if (!user) return;

            const reqs = await authService.getUserRequests(user.id);

            if (user.role === 'provider') {
                const pendingDirect = reqs.filter((r: any) =>
                    r.providerId === user.id && r.status === 'pending'
                );
                setPendingRequests(pendingDirect);
            } else {
                // Client: Check for responses to open requests
                // A response is when an open request has a providerId assigned but is still pending acceptance
                const newProposals = reqs.filter((r: any) =>
                    r.clientId === user.id &&
                    r.request_type === 'open' &&
                    r.status === 'pending' &&
                    r.providerId // Someone applied
                );
                setPendingRequests(newProposals);
            }
        };

        checkRequests();
        const interval = setInterval(checkRequests, 10000); // Check every 10s
        return () => clearInterval(interval);
    }, [user]);

    const handleCreateRequest = () => {
        router.push({
            pathname: '/request',
            params: { serviceType: selectedService.id !== 'all' ? selectedService.id : 'electric' }
        });
    };

    const handleViewServices = () => {
        router.push({
            pathname: '/proposals',
            params: { filterType: selectedService.id }
        });
    };

    if (authLoading || (user === null)) {
        return (
            <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={Colors.dark.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <View style={styles.map}>
                <NativeMap
                    location={location}
                    mapRef={mapRef}
                    selectedServiceId={(mapMode === 'requests' && user?.role === 'provider') ? (user.type || 'all') : selectedService.id}
                    mode={mapMode}
                />
            </View>

            {/* Side Menu Overlay */}
            {isMenuOpen && (
                <View style={[styles.menuOverlay, { paddingTop: insets.top }]}>
                    <TouchableOpacity
                        style={styles.closeMenuBtn}
                        onPress={() => setIsMenuOpen(false)}
                    >
                        <X color="#fff" size={28} />
                    </TouchableOpacity>

                    <View style={styles.menuContent}>
                        <View style={styles.menuHeader}>
                            <View style={styles.menuAvatarLarge}>
                                {user?.image ? (
                                    <Image source={{ uri: user.image }} style={styles.menuAvatarImg} />
                                ) : (
                                    <UserCircle color={Colors.dark.primary} size={80} />
                                )}
                            </View>
                            <Text style={styles.menuUserName}>{user?.name}</Text>
                            <Text style={styles.menuUserEmail}>{user?.email}</Text>
                        </View>

                        <View style={styles.menuList}>
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => { router.push('/profile/me'); setIsMenuOpen(false); }}
                            >
                                <User color={Colors.dark.primary} size={22} />
                                <Text style={styles.menuItemText}>Ver Mi Perfil</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => { router.push('/my-services'); setIsMenuOpen(false); }}
                            >
                                <List color={Colors.dark.primary} size={22} />
                                <Text style={styles.menuItemText}>Mis Servicios e Historial</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => { router.push('/profile/edit'); setIsMenuOpen(false); }}
                            >
                                <Edit color={Colors.dark.primary} size={22} />
                                <Text style={styles.menuItemText}>Editar Perfil</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => { router.push('/settings'); setIsMenuOpen(false); }}
                            >
                                <Settings color={Colors.dark.primary} size={22} />
                                <Text style={styles.menuItemText}>Configuración</Text>
                            </TouchableOpacity>

                            <View style={styles.menuDivider} />

                            <TouchableOpacity
                                style={[styles.menuItem, styles.logoutItem]}
                                onPress={() => { logout(); setIsMenuOpen(false); }}
                            >
                                <LogOut color="#e74c3c" size={22} />
                                <Text style={[styles.menuItemText, { color: '#e74c3c' }]}>Cerrar Sesión</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}

            <TouchableOpacity
                style={styles.floatingMenuBtn}
                onPress={() => setIsMenuOpen(true)}
            >
                <Menu color="#fff" size={24} />
            </TouchableOpacity>

            {(user?.role === 'provider' || user?.role === 'admin') && (
                <TouchableOpacity
                    style={styles.floatingModeBtn}
                    onPress={() => setMapMode(mapMode === 'providers' ? 'requests' : 'providers')}
                >
                    {mapMode === 'providers' ? (
                        <Zap color={Colors.dark.primary} size={24} />
                    ) : (
                        <User color={Colors.dark.success} size={24} />
                    )}
                    <View style={styles.modeIndicator}>
                        <Text style={styles.modeIndicatorText}>
                            {mapMode === 'providers' ? 'BUSCAR TRABAJO' : 'BUSCAR EXPERTOS'}
                        </Text>
                    </View>
                </TouchableOpacity>
            )}

            {/* Main Control Panel (Bottom) */}
            <View style={[styles.footerContainer, { paddingBottom: Math.max(insets.bottom, 20) }]}>

                {pendingRequests.length > 0 && (
                    <TouchableOpacity
                        style={styles.notificationBanner}
                        onPress={() => router.push('/my-services')}
                    >
                        <View style={styles.notificationIcon}>
                            <Activity color="#000" size={16} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.notificationTitle}>
                                {user?.role === 'client' ? '¡NUEVA PROPUESTA RECIBIDA!' : 'NUEVA SOLICITUD DIRECTA'}
                            </Text>
                            <Text style={styles.notificationSub}>
                                {user?.role === 'client'
                                    ? `Tienes ${pendingRequests.length} profesional(es) interesado(s)`
                                    : `Tienes ${pendingRequests.length} servicio(s) esperando respuesta`
                                }
                            </Text>
                        </View>
                        <ChevronDown color={Colors.dark.textMuted} size={16} style={{ transform: [{ rotate: '-90deg' }] }} />
                    </TouchableOpacity>
                )}

                {/* Service Selector */}
                <View style={[styles.selectorWrapper, { zIndex: isSelectorOpen ? 100 : 1 }]}>
                    <Text style={styles.selectorLabel}>
                        {mapMode === 'requests' ? 'Trabajos Disponibles' : '¿Qué necesitas hoy?'}
                    </Text>

                    {/* Dropdown Options - Only allow selection if not in restricted provider request mode */}
                    {isSelectorOpen && !(mapMode === 'requests' && user?.role === 'provider') && (
                        <View style={styles.dropdownList}>
                            {services.map((service: Category) => (
                                <TouchableOpacity
                                    key={service.id}
                                    style={styles.dropdownItem}
                                    onPress={() => {
                                        setSelectedService(service);
                                        setSelectorOpen(false);
                                    }}
                                >
                                    <View style={[styles.iconBoxSmall, { backgroundColor: service.color }]}>
                                        <service.icon color="#fff" size={16} />
                                    </View>
                                    <Text style={styles.dropdownText}>{service.name}</Text>
                                    {selectedService.id === service.id && <View style={styles.activeDot} />}
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    <TouchableOpacity
                        style={[
                            styles.selectorMain,
                            (mapMode === 'requests' && user?.role === 'provider') && { opacity: 0.8, backgroundColor: '#000' }
                        ]}
                        activeOpacity={0.9}
                        onPress={() => {
                            if (mapMode === 'requests' && user?.role === 'provider') {
                                // No action, fixed filter
                            } else {
                                setSelectorOpen(!isSelectorOpen);
                            }
                        }}
                    >
                        {mapMode === 'requests' && user?.role === 'provider' ? (
                            <>
                                <View style={[styles.iconBox, { backgroundColor: COLOR_MAP[user.type || 'all'] || Colors.dark.primary }]}>
                                    {React.createElement(ICON_MAP[user.type || 'all'] || Wrench, { color: "#fff", size: 24 })}
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.selectorText}>Mi Especialidad: {services.find(s => s.id === user.type)?.name || user.type || 'Todos'}</Text>
                                    <Text style={styles.filterHint}>Filtrado automáticamente por tu perfil</Text>
                                </View>
                            </>
                        ) : (
                            <>
                                <View style={[styles.iconBox, { backgroundColor: selectedService.color }]}>
                                    <selectedService.icon color="#fff" size={24} />
                                </View>
                                <Text style={styles.selectorText}>{selectedService.name}</Text>
                                <ChevronDown color={Colors.dark.textMuted} size={16} />
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Dual Buttons Action Row */}
                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.requestButton} onPress={handleCreateRequest}>
                        <PlusCircle color="#000" size={20} />
                        <Text style={styles.requestButtonText}>Crear Solicitud</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.listButton} onPress={handleViewServices}>
                        <List color="#fff" size={20} />
                        <Text style={styles.listButtonText}>Ver Servicios</Text>
                    </TouchableOpacity>
                </View>

                {/* Secondary Action (History) */}
                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => router.push('/my-services')}
                >
                    <History color={Colors.dark.textMuted} size={18} />
                    <Text style={styles.secondaryButtonText}>Mis Servicios e Historial</Text>
                </TouchableOpacity>
            </View>

            {mapLoading && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color={Colors.dark.primary} />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: Colors.dark.background,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
    },
    footerContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: Colors.dark.surface,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: 40,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 20,
    },
    selectorLabel: {
        color: Colors.dark.textMuted,
        fontSize: 14,
        marginBottom: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    selectorWrapper: {
        marginBottom: 20,
    },
    selectorMain: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#121212',
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    iconBox: {
        width: 45,
        height: 45,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    selectorText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
    },
    filterHint: {
        color: Colors.dark.textMuted,
        fontSize: 11,
        marginTop: 2,
    },
    dropdownList: {
        position: 'absolute',
        bottom: 75,
        width: '100%',
        backgroundColor: '#1a1a1a',
        borderRadius: 16,
        padding: 5,
        borderWidth: 1,
        borderColor: '#333',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    iconBoxSmall: {
        width: 30,
        height: 30,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    dropdownText: {
        color: '#ccc',
        fontSize: 16,
        flex: 1,
    },
    activeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.dark.primary,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 15,
    },
    requestButton: {
        flex: 1,
        backgroundColor: Colors.dark.primary,
        flexDirection: 'row',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    requestButtonText: {
        color: '#0B0C10',
        fontSize: 15,
        fontWeight: 'bold',
    },
    listButton: {
        flex: 1,
        backgroundColor: '#1a1a1a',
        flexDirection: 'row',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    listButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
    },
    secondaryButtonText: {
        color: Colors.dark.textMuted,
        fontSize: 13,
        fontWeight: '600',
    },

    // Side Menu Styles
    menuOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.95)',
        zIndex: 1000,
        padding: 30,
    },
    closeMenuBtn: {
        alignSelf: 'flex-end',
        padding: 10,
    },
    menuContent: {
        flex: 1,
        marginTop: 20,
    },
    menuHeader: {
        alignItems: 'center',
        marginBottom: 40,
    },
    menuAvatarLarge: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(102, 252, 241, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: 'rgba(102, 252, 241, 0.2)',
    },
    menuUserName: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    menuUserEmail: {
        color: Colors.dark.textMuted,
        fontSize: 14,
    },
    menuList: {
        gap: 10,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20,
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: 16,
        gap: 15,
    },
    menuItemText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    menuDivider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginVertical: 10,
    },
    logoutItem: {
        backgroundColor: 'rgba(231, 76, 60, 0.05)',
    },

    // Floating Triggers
    floatingMenuBtn: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 10,
    },
    floatingProfileAvatar: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 10,
    },
    menuAvatarImg: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    secondaryButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
        gap: 8,
    },
    floatingModeBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.85)',
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    modeIndicator: {
        paddingRight: 5,
    },
    modeIndicatorText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    notificationBanner: {
        backgroundColor: '#1a1a1a',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 16,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: Colors.dark.primary,
        gap: 12,
    },
    notificationIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.dark.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notificationTitle: {
        color: Colors.dark.primary,
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    notificationSub: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '500',
    }
});
