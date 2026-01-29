import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, ScrollView, Platform } from 'react-native';
// Note: NO import of react-native-maps here to avoid web crashes
import { Colors } from '../constants/Colors';
import { Search, Zap, Wrench, Hammer, Droplets, LucideIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur'; // expo-blur works on web too usually, or fails gracefully

const { width, height } = Dimensions.get('window');

interface Category {
    id: string;
    name: string;
    icon: LucideIcon;
}

const CATEGORIES: Category[] = [
    { id: 'all', name: 'Todos', icon: Search },
    { id: 'electric', name: 'Electricista', icon: Zap },
    { id: 'plumbing', name: 'Plomeria', icon: Droplets },
    { id: 'mechanic', name: 'Mecanica', icon: Wrench },
    { id: 'construction', name: 'Construccion', icon: Hammer },
];

export default function HomeScreenWeb() {
    const router = useRouter();

    const handleRequestService = () => {
        router.push('/request');
    };

    return (
        <View style={styles.container}>
            {/* Fake Map Background for Web */}
            <View style={styles.mapEntry}>
                <View style={styles.mapPlaceholder}>
                    <Text style={styles.mapPlaceholderText}>Map View (Mobile Only)</Text>
                    <Text style={styles.mapPlaceholderSubText}>Use iOS/Android to see live map</Text>
                </View>
            </View>

            <View style={styles.header}>
                <BlurView intensity={80} tint="dark" style={styles.blurContainer}>
                    <TouchableOpacity style={styles.searchBar} activeOpacity={0.8}>
                        <Search color={Colors.dark.textMuted} size={20} />
                        <Text style={styles.searchText}>¿Qué necesitas arreglar hoy?</Text>
                    </TouchableOpacity>
                </BlurView>
            </View>

            <View style={styles.footer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.categories}
                    contentContainerStyle={{ paddingHorizontal: 20 }}
                >
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity key={cat.id} style={styles.categoryCard} activeOpacity={0.7}>
                            <cat.icon color={Colors.dark.text} size={24} />
                            <Text style={styles.categoryText}>{cat.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                <View style={styles.actionContainer}>
                    <TouchableOpacity style={styles.requestButton} onPress={handleRequestService} activeOpacity={0.8}>
                        <Text style={styles.requestButtonText}>Solicitar Servicio</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    mapEntry: {
        width: width,
        height: height,
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#1a1a1a',
    },
    mapPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapPlaceholderText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    mapPlaceholderSubText: {
        color: '#888',
        fontSize: 14,
    },
    header: {
        position: 'absolute',
        top: 60,
        width: '100%',
        paddingHorizontal: 20,
        zIndex: 10,
    },
    blurContainer: {
        borderRadius: 20,
        overflow: 'hidden',
        // Fallback for web if blur doesn't work perfectly
        backgroundColor: Platform.OS === 'web' ? 'rgba(31, 40, 51, 0.8)' : undefined,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(31, 40, 51, 0.4)',
        padding: 15,
    },
    searchText: {
        color: Colors.dark.textMuted,
        marginLeft: 12,
        fontSize: 16,
        fontFamily: 'System',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        paddingBottom: 40,
        zIndex: 10,
    },
    categories: {
        marginBottom: 20,
    },
    categoryCard: {
        backgroundColor: Colors.dark.surface,
        padding: 16,
        borderRadius: 16,
        marginRight: 12,
        alignItems: 'center',
        minWidth: 90,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
        cursor: 'pointer', // web cursor
    },
    categoryText: {
        color: Colors.dark.text,
        marginTop: 8,
        fontSize: 12,
        fontWeight: '600',
    },
    actionContainer: {
        paddingHorizontal: 20,
    },
    requestButton: {
        backgroundColor: Colors.dark.primary,
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: Colors.dark.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 15,
        elevation: 10,
        cursor: 'pointer', // web cursor
    },
    requestButtonText: {
        color: '#0B0C10',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
});
