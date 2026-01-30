import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { Star, Zap, Droplets, Wrench, Hammer, User } from 'lucide-react-native';
import { authService } from '../../services/authService';

const getServiceIcon = (type?: string) => {
    switch (type) {
        case 'electric': return <Zap size={14} color={Colors.dark.primary} />;
        case 'plumbing': return <Droplets size={14} color="#3498db" />;
        case 'mechanic': return <Wrench size={14} color="#e74c3c" />;
        case 'construction': return <Hammer size={14} color="#e67e22" />;
        case 'carpentry': return <Hammer size={14} color="#8e44ad" />;
        case 'cleaning': return <User size={14} color="#2ecc71" />;
        case 'painting': return <User size={14} color="#1abc9c" />;
        default: return <User size={14} color="#fff" />;
    }
};

export default function ProposalsScreen() {
    const router = useRouter();
    const { filterType } = useLocalSearchParams();
    const [allProviders, setAllProviders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetch = async () => {
            const data = await authService.getProviders();
            setAllProviders(data);
            setLoading(false);
        };
        fetch();
    }, []);

    const filteredProviders = useMemo(() => {
        if (!filterType || filterType === 'all') return allProviders;
        return allProviders.filter(p => p.type === filterType);
    }, [filterType, allProviders]);

    const handleAccept = (provider: any) => {
        router.push(`/service/negotiation/${provider.id}`);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <User color="#fff" size={24} style={{ transform: [{ rotate: '180deg' }] }} />
                </TouchableOpacity>
                <View>
                    <Text style={styles.title}>Propuestas Disponibles</Text>
                    <Text style={styles.subtitle}>
                        {filterType && filterType !== 'all'
                            ? `Expertos en ${filterType}`
                            : 'Todos los profesionales disponibles'}
                    </Text>
                </View>
            </View>

            <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 30 }}>
                {loading ? (
                    <ActivityIndicator size="large" color={Colors.dark.primary} style={{ marginTop: 50 }} />
                ) : filteredProviders.length > 0 ? (
                    filteredProviders.map((item) => (
                        <View key={item.id} style={styles.card}>
                            <View style={styles.row}>
                                <Image source={{ uri: item.image }} style={styles.avatar} />
                                <View style={styles.info}>
                                    <View style={styles.nameRow}>
                                        <Text style={styles.name}>{item.name}</Text>
                                        {getServiceIcon(item.type)}
                                    </View>
                                    <View style={styles.stats}>
                                        <Star size={14} color="#FFD700" fill="#FFD700" />
                                        <Text style={styles.statText}>{item.rating} ({item.jobs} trabajos)</Text>
                                    </View>
                                </View>
                                <View style={styles.priceContainer}>
                                    <View style={styles.rateTag}>
                                        <Text style={styles.price}>
                                            ${item.hourly_rate?.min}-{item.hourly_rate?.max}
                                        </Text>
                                        <Text style={styles.priceType}>USD/h</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.actions}>
                                <TouchableOpacity style={styles.profileButton} onPress={() => router.push(`/profile/${item.id}`)}>
                                    <Text style={styles.profileButtonText}>Ver Perfil</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.acceptButton} onPress={() => handleAccept(item)}>
                                    <Text style={styles.acceptText}>Chat / Oferta</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No hay profesionales disponibles en esta categoría.</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background, padding: 20, paddingTop: 60 },
    header: { marginBottom: 25, flexDirection: 'row', alignItems: 'center', gap: 15 },
    backButton: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: 10,
        borderRadius: 12,
    },
    title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    subtitle: { color: Colors.dark.textMuted, marginTop: 2, fontSize: 13, textTransform: 'capitalize' },
    list: { flex: 1 },
    card: {
        backgroundColor: Colors.dark.surface,
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    row: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, borderColor: '#444' },
    info: { flex: 1, marginLeft: 15 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
    name: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
    stats: { flexDirection: 'row', alignItems: 'center' },
    statText: { color: Colors.dark.textMuted, marginLeft: 5, fontSize: 13 },
    priceContainer: { alignItems: 'flex-end' },
    price: { color: Colors.dark.primary, fontSize: 16, fontWeight: 'bold' },
    priceType: { color: Colors.dark.textMuted, fontSize: 10, fontWeight: '600' },
    rateTag: {
        backgroundColor: 'rgba(102, 252, 241, 0.05)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(102, 252, 241, 0.1)',
    },
    actions: { flexDirection: 'row', marginTop: 16, gap: 12 },
    profileButton: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: 'rgba(255, 255, 255, 0.05)', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    profileButtonText: { color: '#fff', fontWeight: '600' },
    acceptButton: { flex: 1.5, paddingVertical: 12, borderRadius: 12, backgroundColor: Colors.dark.primary, alignItems: 'center' },
    acceptText: { color: '#000', fontWeight: 'bold' },
    emptyState: { padding: 40, alignItems: 'center' },
    emptyText: { color: '#666', textAlign: 'center' }
});
