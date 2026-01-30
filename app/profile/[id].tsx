import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Star, ShieldCheck, MapPin, Award, ThumbsUp, Briefcase, Zap, CheckCircle, DollarSign, Droplets, Wrench, Hammer, X } from 'lucide-react-native';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

const IconMap: any = {
    ShieldCheck,
    Star,
    Award,
    Zap,
    CheckCircle
};

export default function ProviderProfileScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { user: currentUser } = useAuth();
    const insets = useSafeAreaInsets();

    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);

    const isMe = id === 'me';
    const displayId = isMe ? currentUser?.id : id;

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            if (isMe && currentUser) {
                // If it's me, we might still want to fetch fresh data from API
                const data = await authService.getProviderById(currentUser.id);
                setProfile(data || currentUser);
            } else if (id) {
                const data = await authService.getProviderById(id as string);
                setProfile(data);
            }
            setLoading(false);
        };
        fetchProfile();
    }, [id, isMe, currentUser]);

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={Colors.dark.primary} />
            </View>
        );
    }

    if (!profile) {
        return (
            <View style={styles.container}>
                <Text style={{ color: '#fff', textAlign: 'center', marginTop: 100 }}>Usuario no encontrado</Text>
            </View>
        );
    }

    // Now uses data from the API response
    const reviews = profile.reviews || [];
    const portfolio = profile.portfolio || [];
    const badges = profile.badges || [];

    const getServiceIcon = (type: string) => {
        const size = 16;
        const color = Colors.dark.primary;
        switch (type) {
            case 'electric': return <Zap size={size} color={color} />;
            case 'plumbing': return <Droplets size={size} color={color} />;
            case 'mechanic': return <Wrench size={size} color={color} />;
            case 'construction': return <Hammer size={size} color={color} />;
            case 'carpentry': return <Hammer size={size} color={color} />;
            case 'cleaning': return <Briefcase size={size} color={color} />;
            case 'painting': return <Zap size={size} color={color} />;
            default: return <Briefcase size={size} color={color} />;
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.profileHeader}>
                    <Image source={{ uri: profile.image }} style={styles.avatar} />
                    <View style={styles.verifiedBadge}>
                        <ShieldCheck color={Colors.dark.background} size={14} />
                    </View>
                    <Text style={styles.name}>{profile.name}</Text>
                    <View style={styles.professionRow}>
                        {profile.role === 'provider' && getServiceIcon(profile.type || '')}
                        <Text style={styles.profession}>{profile.role === 'provider' ? profile.type : 'Cliente'}</Text>
                    </View>
                    <View style={styles.locationRow}>
                        <MapPin color={Colors.dark.textMuted} size={14} />
                        <Text style={styles.locationText}>{profile.location_name || 'Los Teques, Venezuela'}</Text>
                    </View>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{profile.rating || 'N/A'}</Text>
                        <View style={styles.statLabelRow}>
                            <Star size={12} color="#F1C40F" fill="#F1C40F" />
                            <Text style={styles.statLabel}>Rating</Text>
                        </View>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{profile.jobs || 0}</Text>
                        <View style={styles.statLabelRow}>
                            <Briefcase size={12} color={Colors.dark.primary} />
                            <Text style={styles.statLabel}>Trabajos</Text>
                        </View>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>100%</Text>
                        <View style={styles.statLabelRow}>
                            <ThumbsUp size={12} color={Colors.dark.success} />
                            <Text style={styles.statLabel}>Éxito</Text>
                        </View>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: Colors.dark.success }]}>${profile.hourly_rate?.min || 0}-${profile.hourly_rate?.max || 0}</Text>
                        <View style={styles.statLabelRow}>
                            <DollarSign size={12} color={Colors.dark.success} />
                            <Text style={styles.statLabel}>$/h</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Sobre mí</Text>
                    <Text style={styles.aboutText}>{profile.about || 'Sin descripción disponible.'}</Text>

                    <View style={styles.badgesRow}>
                        {badges.map((badge: any) => {
                            const Icon = IconMap[badge.icon] || Award;
                            return (
                                <View key={badge.id} style={styles.badgeTag}>
                                    <Icon color={Colors.dark.primary} size={14} />
                                    <Text style={styles.badgeText}>{badge.name}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {portfolio.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Portafolio Reciente</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.portfolioScroll}>
                            {portfolio.map((item: any) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={{ marginRight: 15 }}
                                    onPress={() => {
                                        setSelectedItem(item);
                                        setIsModalVisible(true);
                                    }}
                                >
                                    <Image source={{ uri: item.imageUrl }} style={styles.portfolioImg} />
                                    <Text style={{ color: '#888', fontSize: 10, marginTop: 5 }}>{item.title}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}

                <Modal
                    visible={isModalVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setIsModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => setIsModalVisible(false)}
                            >
                                <X color="#fff" size={24} />
                            </TouchableOpacity>

                            {selectedItem && (
                                <ScrollView bounces={false}>
                                    <Image
                                        source={{ uri: selectedItem.imageUrl }}
                                        style={styles.modalImage}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.modalTextContainer}>
                                        <Text style={styles.modalTitle}>{selectedItem.title}</Text>
                                        <Text style={styles.modalDescription}>
                                            {selectedItem.description || "Sin descripción adicional."}
                                        </Text>
                                    </View>
                                </ScrollView>
                            )}
                        </View>
                    </View>
                </Modal>

                {reviews.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Reseñas</Text>
                        {reviews.map((review: any) => (
                            <View key={review.id} style={styles.reviewCard}>
                                <View style={styles.reviewHeader}>
                                    <Text style={styles.reviewUser}>{review.userName}</Text>
                                    <View style={styles.reviewStars}>
                                        <Star size={12} color="#F1C40F" fill="#F1C40F" />
                                        <Text style={styles.reviewRating}>{review.rating}</Text>
                                    </View>
                                </View>
                                <Text style={styles.reviewComment}>{review.comment}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <View style={{ height: 80 }} />
            </ScrollView>

            {isMe && (
                <View style={[styles.footerAction, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                    <TouchableOpacity
                        style={styles.hireButton}
                        onPress={() => router.push('/profile/edit')}
                    >
                        <Text style={styles.hireText}>Editar Perfil</Text>
                    </TouchableOpacity>
                </View>
            )}

            {!isMe && profile.role === 'provider' && (
                <View style={[styles.footerAction, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                    <TouchableOpacity
                        style={styles.hireButton}
                        onPress={() => router.push({
                            pathname: '/request',
                            params: {
                                providerId: profile.id,
                                serviceType: profile.type || 'all',
                                requestType: 'direct'
                            }
                        })}
                    >
                        <Text style={styles.hireText}>Contratar Ahora</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    header: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
    },
    backButton: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 8,
        borderRadius: 20,
    },
    scrollContent: {
        paddingTop: 80,
        paddingBottom: 20,
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: 25,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: Colors.dark.primary,
        marginBottom: 15,
    },
    verifiedBadge: {
        position: 'absolute',
        bottom: 85,
        right: width / 2 - 50,
        backgroundColor: Colors.dark.primary,
        borderRadius: 12,
        padding: 4,
        borderWidth: 2,
        borderColor: Colors.dark.background,
    },
    name: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    professionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    profession: {
        color: Colors.dark.primary,
        fontSize: 16,
        fontWeight: '600',
        textTransform: 'capitalize'
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    locationText: {
        color: Colors.dark.textMuted,
        fontSize: 14,
    },
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.dark.surface,
        marginHorizontal: 20,
        borderRadius: 16,
        padding: 20,
        justifyContent: 'space-around',
        marginBottom: 30,
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    statLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statLabel: {
        color: Colors.dark.textMuted,
        fontSize: 12,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#333',
        height: '100%',
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    aboutText: {
        color: '#ccc',
        lineHeight: 22,
        marginBottom: 15,
    },
    badgesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    badgeTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(102, 252, 241, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 5,
    },
    badgeText: {
        color: Colors.dark.primary,
        fontSize: 12,
        fontWeight: '600',
    },
    portfolioScroll: {
        marginLeft: -5,
    },
    portfolioImg: {
        width: 140,
        height: 100,
        borderRadius: 12,
        backgroundColor: '#333',
    },
    reviewCard: {
        backgroundColor: Colors.dark.surface,
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    reviewUser: {
        color: '#fff',
        fontWeight: 'bold',
    },
    reviewStars: {
        flexDirection: 'row',
        gap: 4,
    },
    reviewRating: {
        color: '#F1C40F',
        fontWeight: 'bold',
    },
    reviewComment: {
        color: '#ccc',
        fontStyle: 'italic',
        fontSize: 13,
    },
    footerAction: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: Colors.dark.background,
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#333',
    },
    hireButton: {
        backgroundColor: Colors.dark.primary,
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    hireText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        maxHeight: '80%',
        backgroundColor: Colors.dark.surface,
        borderRadius: 20,
        overflow: 'hidden',
    },
    closeButton: {
        position: 'absolute',
        top: 15,
        right: 15,
        zIndex: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        padding: 5,
    },
    modalImage: {
        width: '100%',
        height: 250,
    },
    modalTextContainer: {
        padding: 20,
    },
    modalTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    modalDescription: {
        color: '#ccc',
        fontSize: 16,
        lineHeight: 24,
    },
});
