import React, { useMemo, useState, useEffect } from 'react';
import MapView, { Marker, PROVIDER_DEFAULT, Callout } from 'react-native-maps';
import { View, StyleSheet, Text, Platform, TouchableOpacity, Image } from 'react-native';
import { Zap, Droplets, Wrench, Hammer, Star, ChevronRight, X } from 'lucide-react-native';
import { Colors } from '../constants/Colors';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const DARK_MAP_STYLE = [
    { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
    { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
    { "elementType": "labels.text.stroke", "stylers": [{ "color": "#212121" }] },
    { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
];

interface NativeMapProps {
    location: Location.LocationObject | null;
    mapRef: React.RefObject<MapView>;
    selectedServiceId?: string;
    mode: 'providers' | 'requests';
}

const getIcon = (type: string) => {
    switch (type) {
        case 'electric': return <Zap size={14} color="black" />;
        case 'plumbing': return <Droplets size={14} color="white" />;
        case 'mechanic': return <Wrench size={14} color="white" />;
        case 'construction': return <Hammer size={14} color="white" />;
        case 'carpentry': return <Hammer size={14} color="white" />;
        case 'cleaning': return <Droplets size={14} color="white" />; // Fallback icon
        case 'painting': return <Zap size={14} color="black" />; // Fallback icon
        default: return <Zap size={14} color="black" />;
    }
};

const getBgColor = (type: string) => {
    switch (type) {
        case 'electric': return Colors.dark.primary;
        case 'plumbing': return '#3498db';
        case 'mechanic': return '#e74c3c';
        case 'construction': return '#e67e22';
        case 'carpentry': return '#8e44ad';
        case 'cleaning': return '#2ecc71';
        case 'painting': return '#1abc9c';
        default: return Colors.dark.primary;
    }
};

export default function NativeMap({ location, mapRef, selectedServiceId = 'all', mode }: NativeMapProps) {
    const router = useRouter();
    const { user } = useAuth();
    const [selectedItem, setSelectedItem] = React.useState<any>(null);
    const [providers, setProviders] = useState<any[]>([]);
    const [jobRequests, setJobRequests] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (mode === 'providers') {
                    console.log("[NativeMap] Fetching providers...");
                    const data = await authService.getProviders();
                    setProviders(data);
                } else {
                    console.log("[NativeMap] Fetching job requests...");
                    const data = await authService.getJobRequests(selectedServiceId);
                    setJobRequests(data);
                }
            } catch (err) {
                console.error("[NativeMap] Failed to fetch map data", err);
            }
        };
        fetchData();

        // Polling loop for job requests if in requests mode
        const interval = mode === 'requests' ? setInterval(fetchData, 10000) : null;
        return () => { if (interval) clearInterval(interval); };
    }, [mode, selectedServiceId]);

    const filteredProviders = useMemo(() => {
        if (selectedServiceId === 'all') return providers;
        return providers.filter(p => p.type === selectedServiceId);
    }, [selectedServiceId, providers]);

    return (
        <View style={{ flex: 1 }}>
            <MapView
                ref={mapRef}
                style={styles.map}
                customMapStyle={DARK_MAP_STYLE}
                userInterfaceStyle="dark"
                showsUserLocation={true}
                showsCompass={false}
                provider={Platform.OS === 'android' ? 'google' : PROVIDER_DEFAULT}
                initialRegion={{
                    latitude: 10.3435,
                    longitude: -67.0425,
                    latitudeDelta: 0.04,
                    longitudeDelta: 0.04,
                }}
            >
                {mode === 'providers' ? (
                    filteredProviders.map((provider: any) => (
                        <Marker
                            key={`p-${provider.id}`}
                            coordinate={{
                                latitude: provider.latitude,
                                longitude: provider.longitude,
                            }}
                            onPress={() => {
                                setSelectedItem({ ...provider, itemType: 'provider' });
                            }}
                        >
                            <View style={styles.markerOuter}>
                                <View style={[styles.markerInner, { backgroundColor: getBgColor(provider.type) }]}>
                                    {getIcon(provider.type)}
                                </View>
                            </View>
                        </Marker>
                    ))
                ) : (
                    jobRequests.map((job: any) => (
                        <Marker
                            key={`j-${job.id}`}
                            coordinate={{
                                latitude: job.latitude,
                                longitude: job.longitude,
                            }}
                            onPress={() => {
                                setSelectedItem({ ...job, itemType: 'job' });
                            }}
                        >
                            <View style={styles.markerOuter}>
                                <View style={[styles.markerInner, { backgroundColor: Colors.dark.success }]}>
                                    {getIcon(job.type)}
                                </View>
                            </View>
                        </Marker>
                    ))
                )}
            </MapView>

            {
                selectedItem && selectedItem.itemType === 'provider' && (
                    <View style={styles.popupContainer}>
                        <TouchableOpacity
                            style={styles.popupContent}
                            activeOpacity={0.9}
                            onPress={() => router.push(`/profile/${selectedItem.id}`)}
                        >
                            <View style={styles.popupHeader}>
                                <View style={styles.popupMainInfo}>
                                    <Image
                                        source={{ uri: selectedItem.image }}
                                        style={styles.popupAvatar}
                                    />
                                    <View style={styles.textContainer}>
                                        <Text style={styles.popupName}>{selectedItem.name}</Text>
                                        <View style={styles.popupRow}>
                                            <Star size={14} color="#F1C40F" fill="#F1C40F" />
                                            <Text style={styles.popupRating}>{selectedItem.rating}</Text>
                                            <Text style={styles.popupJobs}>({selectedItem.jobs} trabajos)</Text>
                                            <View style={styles.rateContainer}>
                                                <Text style={styles.rateText}>
                                                    ${selectedItem.hourly_rate?.min}-${selectedItem.hourly_rate?.max}/h
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        setSelectedItem(null);
                                    }}
                                >
                                    <X size={20} color="#666" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.popupFooter}>
                                <Text style={styles.popupActionText}>Ver Perfil Completo</Text>
                                <ChevronRight size={18} color={Colors.dark.primary} />
                            </View>
                        </TouchableOpacity>
                    </View>
                )
            }

            {
                selectedItem && selectedItem.itemType === 'job' && (
                    <View style={styles.popupContainer}>
                        <TouchableOpacity
                            style={styles.popupContent}
                            activeOpacity={0.9}
                            onPress={() => router.push(`/service/negotiation/${selectedItem.id}`)}
                        >
                            <View style={styles.popupHeader}>
                                <View style={styles.popupMainInfo}>
                                    <View style={[styles.popupAvatar, { backgroundColor: Colors.dark.surface, justifyContent: 'center', alignItems: 'center' }]}>
                                        {getIcon(selectedItem.type)}
                                    </View>
                                    <View style={styles.textContainer}>
                                        <Text style={styles.popupName}>{selectedItem.title}</Text>
                                        <View style={styles.popupRow}>
                                            <Text style={styles.popupJobs}>Cliente: {selectedItem.client?.name}</Text>
                                            <View style={[styles.rateContainer, { backgroundColor: 'rgba(46, 204, 113, 0.1)' }]}>
                                                <Text style={[styles.rateText, { color: Colors.dark.success }]}>
                                                    Presupuesto: ${selectedItem.budget_min}-${selectedItem.budget_max}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        setSelectedItem(null);
                                    }}
                                >
                                    <X size={20} color="#666" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.popupFooter}>
                                {(() => {
                                    // Status Logic
                                    // Hook moved to top level
                                    const isApplied = user && selectedItem.candidates && selectedItem.candidates.includes(user.id);
                                    const isAccepted = user && selectedItem.providerId === user.id;
                                    const isTaken = selectedItem.providerId && selectedItem.providerId !== user?.id;

                                    if (isAccepted) {
                                        return (
                                            <>
                                                <Text style={[styles.popupActionText, { color: '#2ecc71' }]}>¡Trabajo Aceptado!</Text>
                                                <Star size={18} color="#2ecc71" fill="#2ecc71" />
                                            </>
                                        );
                                    }
                                    if (isTaken) {
                                        return (
                                            <>
                                                <Text style={[styles.popupActionText, { color: '#e74c3c' }]}>Ocupado / No Seleccionado</Text>
                                                <X size={18} color="#e74c3c" />
                                            </>
                                        );
                                    }
                                    if (isApplied) {
                                        return (
                                            <>
                                                <Text style={[styles.popupActionText, { color: '#F1C40F' }]}>Aplicaste a este trabajo</Text>
                                                <Zap size={18} color="#F1C40F" />
                                            </>
                                        );
                                    }
                                    return (
                                        <>
                                            <Text style={[styles.popupActionText, { color: Colors.dark.success }]}>Aplicar a este trabajo</Text>
                                            <ChevronRight size={18} color={Colors.dark.success} />
                                        </>
                                    );
                                })()}
                            </View>
                        </TouchableOpacity>
                    </View>
                )
            }
        </View >
    );
}

const styles = StyleSheet.create({
    map: { flex: 1 },
    markerOuter: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    markerInner: {
        padding: 6,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
        elevation: 4,
    },
    popupContainer: {
        position: 'absolute',
        bottom: 320, // High enough to clear the HomeScreen footer
        left: 20,
        right: 20,
        zIndex: 1000,
    },
    popupContent: {
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
    },
    popupHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    popupMainInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    popupAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#333',
    },
    textContainer: {
        flex: 1,
    },
    popupName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    popupRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    popupRating: {
        color: '#F1C40F',
        fontSize: 14,
        fontWeight: 'bold',
    },
    popupJobs: {
        color: '#888',
        fontSize: 12,
    },
    rateContainer: {
        marginLeft: 'auto',
        backgroundColor: 'rgba(102, 252, 241, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    rateText: {
        color: Colors.dark.primary,
        fontSize: 12,
        fontWeight: 'bold',
    },
    closeButton: {
        padding: 4,
    },
    popupFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
        paddingTop: 12,
    },
    popupActionText: {
        color: Colors.dark.primary,
        fontWeight: '600',
        fontSize: 14,
    }

});
