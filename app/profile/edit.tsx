import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, ActivityIndicator, Platform, Image, Modal, ScrollView as NativeScrollView, TextInput, KeyboardAvoidingView, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Camera, User, Mail, Phone, Briefcase, MapPin, Save, Zap, Droplets, Wrench, Hammer, Plus, DollarSign, Image as ImageIcon, Trash2, AlertCircle, X, Edit, LucideIcon } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export default function EditProfileScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { user, updateUser } = useAuth();
    const [isSaving, setIsSaving] = useState(false);

    const ICON_MAP: Record<string, LucideIcon> = {
        'electric': Zap,
        'plumbing': Droplets,
        'mechanic': Wrench,
        'construction': Hammer,
        'carpentry': Hammer,
        'cleaning': Briefcase,
        'painting': Edit,
    };

    const [services, setServices] = useState<any[]>([]);
    const [isLoadingServices, setIsLoadingServices] = useState(true);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const fetched = await authService.getServices();
                setServices(fetched);
            } catch (error) {
                console.error("Error fetching services", error);
            } finally {
                setIsLoadingServices(false);
            }
        };
        fetchServices();
    }, []);

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '+58 424 1234567',
        about: user?.about || '',
        location: user?.location_name || 'Los Teques, Venezuela',
        type: user?.type || 'electric',
        hourly_rate_min: user?.hourly_rate?.min?.toString() || '15',
        hourly_rate_max: user?.hourly_rate?.max?.toString() || '25',
        portfolio: [] as any[],
        photo: user?.image || '',
    });

    const [editingItem, setEditingItem] = useState<any>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    useEffect(() => {
        const loadInitialData = async () => {
            if (user) {
                const userPortfolio = await authService.getPortfolio(user.id);
                setFormData({
                    name: user.name || '',
                    email: user.email || '',
                    phone: user.phone || '+58 424 1234567',
                    about: user.about || '',
                    location: user.location_name || 'Los Teques, Venezuela',
                    type: user.type || 'electric',
                    hourly_rate_min: user.hourly_rate?.min?.toString() || '15',
                    hourly_rate_max: user.hourly_rate?.max?.toString() || '25',
                    portfolio: userPortfolio || [],
                    photo: user.image || '',
                });
            }
        };
        loadInitialData();
    }, [user]);

    const pickProfileImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            setFormData({ ...formData, photo: result.assets[0].uri });
        }
    };

    const addPortfolioItem = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (result.canceled) return;

        const newItem = {
            imageUrl: result.assets[0].uri,
            title: '',
            description: ''
        };

        const newPortfolio = [...formData.portfolio, newItem];
        setFormData({
            ...formData,
            portfolio: newPortfolio
        });

        // Open edit modal for the new item
        setEditingItem({ ...newItem, index: newPortfolio.length - 1 });
        setIsEditModalOpen(true);
    };

    const removePortfolioItem = (index: number) => {
        const newPortfolio = [...formData.portfolio];
        newPortfolio.splice(index, 1);
        setFormData({
            ...formData,
            portfolio: newPortfolio
        });
    };

    const openEditPortfolio = (item: any, index: number) => {
        setEditingItem({ ...item, index });
        setIsEditModalOpen(true);
    };

    const savePortfolioEdit = () => {
        const newPortfolio = [...formData.portfolio];
        // Preserve the original ID if it exists
        newPortfolio[editingItem.index] = {
            ...newPortfolio[editingItem.index],
            imageUrl: editingItem.imageUrl,
            title: editingItem.title,
            description: editingItem.description
        };
        setFormData({ ...formData, portfolio: newPortfolio });
        setIsEditModalOpen(false);
        setEditingItem(null);
    };

    const handleSave = async () => {
        if (!user) return;

        setIsSaving(true);
        try {
            console.log("[EditProfile] Starting save process...");

            // 1. Update portfolio first 
            const portOk = await authService.updatePortfolio(user.id, formData.portfolio);
            if (!portOk) {
                console.error("[EditProfile] Portfolio update failed");
                Alert.alert("Error", "No se pudo actualizar el portafolio");
                setIsSaving(false);
                return;
            }

            // 2. Update profile data
            const updates = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                about: formData.about,
                location_name: formData.location,
                type: formData.type,
                image: formData.photo,
                hourly_rate: {
                    min: parseInt(formData.hourly_rate_min),
                    max: parseInt(formData.hourly_rate_max)
                }
            };

            const updatedProfile = await authService.updateProfile(user.id, updates);
            if (!updatedProfile) {
                console.error("[EditProfile] Profile update failed");
                Alert.alert("Error", "No se pudo actualizar el perfil");
                setIsSaving(false);
                return;
            }

            // 3. Fetch full fresh user (to get everything including badges and portfolio in one object)
            const freshUser = await authService.getProviderById(user.id);

            if (freshUser) {
                await updateUser(freshUser);
                console.log("[EditProfile] Full user updated successfully");
                Alert.alert("Éxito", "Perfil y portafolio actualizados correctamente");
                router.back();
            } else {
                // Fallback to updatedProfile if fetch fails
                await updateUser(updatedProfile);
                router.back();
            }
        } catch (error) {
            console.error("[EditProfile] Unexpected save error:", error);
            Alert.alert("Error", "Ocurrió un error inesperado al guardar");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Editar Perfil</Text>
                <TouchableOpacity onPress={handleSave}>
                    <Text style={styles.saveText}>Guardar</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <NativeScrollView contentContainerStyle={styles.content}>
                    <View style={styles.photoSection}>
                        <View style={styles.photoContainer}>
                            {formData.photo || user?.image ? (
                                <Image source={{ uri: formData.photo || user?.image }} style={styles.photo} />
                            ) : (
                                <View style={[styles.photo, styles.photoPlaceholder]}>
                                    <User color={Colors.dark.textMuted} size={40} />
                                </View>
                            )}
                            <TouchableOpacity style={styles.cameraBtn} onPress={pickProfileImage}>
                                <Camera color="#000" size={18} />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.photoHint}>Toca para cambiar foto</Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nombre Completo</Text>
                            <View style={styles.inputWrapper}>
                                <User color={Colors.dark.primary} size={20} />
                                <TextInput
                                    style={styles.input}
                                    value={formData.name}
                                    onChangeText={(t) => setFormData({ ...formData, name: t })}
                                    placeholder="Tu nombre"
                                    placeholderTextColor="#555"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Correo Electrónico</Text>
                            <View style={styles.inputWrapper}>
                                <Mail color={Colors.dark.primary} size={20} />
                                <TextInput
                                    style={styles.input}
                                    value={formData.email}
                                    onChangeText={(t) => setFormData({ ...formData, email: t })}
                                    placeholder="tu@email.com"
                                    placeholderTextColor="#555"
                                    keyboardType="email-address"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Teléfono</Text>
                            <View style={styles.inputWrapper}>
                                <Phone color={Colors.dark.primary} size={20} />
                                <TextInput
                                    style={styles.input}
                                    value={formData.phone}
                                    onChangeText={(t) => setFormData({ ...formData, phone: t })}
                                    placeholder="+58 ..."
                                    placeholderTextColor="#555"
                                    keyboardType="phone-pad"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Ubicación</Text>
                            <View style={styles.inputWrapper}>
                                <MapPin color={Colors.dark.primary} size={20} />
                                <TextInput
                                    style={styles.input}
                                    value={formData.location}
                                    onChangeText={(t) => setFormData({ ...formData, location: t })}
                                    placeholder="Ciudad, País"
                                    placeholderTextColor="#555"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Sobre mí</Text>
                            <View style={[styles.inputWrapper, { alignItems: 'flex-start', paddingTop: 12, height: 100 }]}>
                                <Briefcase color={Colors.dark.primary} size={20} />
                                <TextInput
                                    style={[styles.input, { textAlignVertical: 'top' }]}
                                    value={formData.about}
                                    onChangeText={(t) => setFormData({ ...formData, about: t })}
                                    placeholder="Cuéntanos un poco sobre ti..."
                                    placeholderTextColor="#555"
                                    multiline
                                    numberOfLines={4}
                                />
                            </View>
                        </View>

                        {user?.role === 'provider' && (
                            <>
                                <View style={styles.dividerLarge} />
                                <Text style={styles.sectionTitle}>Configuración de Profesional</Text>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Categoría de Servicio</Text>
                                    <View style={styles.categoryGrid}>
                                        {services.map((s) => {
                                            const Icon = ICON_MAP[s.slug] || Wrench;
                                            return (
                                                <TouchableOpacity
                                                    key={s.id}
                                                    style={[
                                                        styles.categoryCard,
                                                        formData.type === s.slug && styles.categoryCardActive
                                                    ]}
                                                    onPress={() => setFormData({ ...formData, type: s.slug })}
                                                >
                                                    <Icon
                                                        size={20}
                                                        color={formData.type === s.slug ? '#000' : Colors.dark.primary}
                                                    />
                                                    <Text style={[
                                                        styles.categoryText,
                                                        formData.type === s.slug && styles.categoryTextActive
                                                    ]}>{s.name}</Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Tarifa por Hora (USD)</Text>
                                    <View style={styles.rateRow}>
                                        <View style={styles.rateInputWrapper}>
                                            <Text style={styles.rateLabel}>Mín</Text>
                                            <View style={styles.smallInputWrapper}>
                                                <DollarSign size={14} color={Colors.dark.success} />
                                                <TextInput
                                                    style={styles.smallInput}
                                                    value={formData.hourly_rate_min}
                                                    onChangeText={(t) => setFormData({ ...formData, hourly_rate_min: t })}
                                                    keyboardType="numeric"
                                                />
                                            </View>
                                        </View>
                                        <View style={styles.rateInputWrapper}>
                                            <Text style={styles.rateLabel}>Máx</Text>
                                            <View style={styles.smallInputWrapper}>
                                                <DollarSign size={14} color={Colors.dark.success} />
                                                <TextInput
                                                    style={styles.smallInput}
                                                    value={formData.hourly_rate_max}
                                                    onChangeText={(t) => setFormData({ ...formData, hourly_rate_max: t })}
                                                    keyboardType="numeric"
                                                />
                                            </View>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <View style={styles.labelRow}>
                                        <View>
                                            <Text style={styles.label}>Portafolio de Trabajos</Text>
                                            <Text style={styles.subLabel}>{formData.portfolio.length} imágenes añadidas</Text>
                                        </View>
                                        <TouchableOpacity style={styles.addPortBtn} onPress={addPortfolioItem}>
                                            <Plus size={14} color={Colors.dark.primary} />
                                            <Text style={styles.addPortText}>Añadir</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <NativeScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.portScroll}>
                                        <TouchableOpacity style={styles.addPortCard} onPress={addPortfolioItem}>
                                            <ImageIcon size={24} color={Colors.dark.textMuted} />
                                            <Text style={styles.addPortHint}>Nueva Foto</Text>
                                        </TouchableOpacity>
                                        {formData.portfolio.map((item: any, idx: number) => (
                                            <View key={idx} style={styles.portImgContainer}>
                                                <TouchableOpacity onPress={() => openEditPortfolio(item, idx)}>
                                                    <Image source={{ uri: item.imageUrl }} style={styles.portImg} />
                                                    {item.title ? (
                                                        <View style={styles.portInfoOverlay}>
                                                            <Text style={styles.portInfoTitle} numberOfLines={1}>{item.title}</Text>
                                                        </View>
                                                    ) : null}
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={styles.removeImgBtn}
                                                    onPress={() => removePortfolioItem(idx)}
                                                >
                                                    <Trash2 size={12} color="#fff" />
                                                </TouchableOpacity>
                                            </View>
                                        ))}
                                    </NativeScrollView>
                                </View>
                            </>
                        )}
                    </View>

                    {/* Edit Portfolio Item Modal */}
                    <Modal
                        visible={isEditModalOpen}
                        transparent
                        animationType="slide"
                        onRequestClose={() => setIsEditModalOpen(false)}
                    >
                        <View style={styles.modalOverlay}>
                            <View style={styles.modalContent}>
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>Detalles del Trabajo</Text>
                                    <TouchableOpacity onPress={() => setIsEditModalOpen(false)}>
                                        <X color="#fff" size={24} />
                                    </TouchableOpacity>
                                </View>

                                {editingItem && (
                                    <NativeScrollView style={styles.modalBody}>
                                        <Image source={{ uri: editingItem.imageUrl }} style={styles.modalImg} />

                                        <View style={styles.inputGroup}>
                                            <Text style={styles.label}>Título del Trabajo</Text>
                                            <View style={styles.inputWrapper}>
                                                <TextInput
                                                    style={styles.input}
                                                    value={editingItem.title}
                                                    onChangeText={(t) => setEditingItem({ ...editingItem, title: t })}
                                                    placeholder="Ej: Instalación de Tablero"
                                                    placeholderTextColor="#555"
                                                />
                                            </View>
                                        </View>

                                        <View style={styles.inputGroup}>
                                            <Text style={styles.label}>Descripción</Text>
                                            <View style={[styles.inputWrapper, { height: 100, alignItems: 'flex-start', paddingTop: 10 }]}>
                                                <TextInput
                                                    style={[styles.input, { textAlignVertical: 'top' }]}
                                                    value={editingItem.description}
                                                    onChangeText={(t) => setEditingItem({ ...editingItem, description: t })}
                                                    placeholder="Describe lo que hiciste..."
                                                    placeholderTextColor="#555"
                                                    multiline
                                                    numberOfLines={4}
                                                />
                                            </View>
                                        </View>

                                        <TouchableOpacity style={styles.modalSaveBtn} onPress={savePortfolioEdit}>
                                            <Text style={styles.modalSaveBtnText}>Confirmar Detalle</Text>
                                        </TouchableOpacity>
                                    </NativeScrollView>
                                )}
                            </View>
                        </View>
                    </Modal>

                    <TouchableOpacity
                        style={[styles.mainSaveBtn, isSaving && { opacity: 0.7 }]}
                        onPress={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <Text style={styles.mainSaveBtnText}>Guardando...</Text>
                        ) : (
                            <>
                                <Save color="#000" size={20} />
                                <Text style={styles.mainSaveBtnText}>Guardar Cambios</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <View style={{ height: 40 }} />
                </NativeScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    saveText: {
        color: Colors.dark.primary,
        fontSize: 16,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
    },
    photoSection: {
        alignItems: 'center',
        marginBottom: 30,
    },
    photoContainer: {
        position: 'relative',
        marginBottom: 10,
    },
    photo: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: Colors.dark.primary,
    },
    photoPlaceholder: {
        backgroundColor: Colors.dark.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cameraBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: Colors.dark.primary,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: Colors.dark.background,
    },
    photoHint: {
        color: Colors.dark.textMuted,
        fontSize: 12,
    },
    form: {
        gap: 20,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        color: Colors.dark.textMuted,
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.surface,
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 55,
        borderWidth: 1,
        borderColor: '#333',
    },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        marginLeft: 12,
    },
    mainSaveBtn: {
        backgroundColor: Colors.dark.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 16,
        marginTop: 40,
        gap: 10,
    },
    mainSaveBtnText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
    },
    dividerLarge: {
        height: 1,
        backgroundColor: '#222',
        marginVertical: 10,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    categoryCard: {
        flex: 1,
        minWidth: '45%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: Colors.dark.surface,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
    },
    categoryCardActive: {
        backgroundColor: Colors.dark.primary,
        borderColor: Colors.dark.primary,
    },
    categoryText: {
        color: '#ccc',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryTextActive: {
        color: '#000',
    },
    rateRow: {
        flexDirection: 'row',
        gap: 15,
    },
    rateInputWrapper: {
        flex: 1,
        gap: 5,
    },
    rateLabel: {
        color: Colors.dark.textMuted,
        fontSize: 11,
        marginLeft: 5,
    },
    smallInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.surface,
        borderRadius: 10,
        paddingHorizontal: 10,
        height: 45,
        borderWidth: 1,
        borderColor: '#333',
    },
    smallInput: {
        flex: 1,
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
        marginLeft: 5,
    },
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    addPortBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    addPortText: {
        color: Colors.dark.primary,
        fontSize: 12,
        fontWeight: '600',
    },
    portScroll: {
        marginTop: 5,
    },
    addPortCard: {
        width: 100,
        height: 80,
        borderRadius: 12,
        backgroundColor: Colors.dark.surface,
        borderWidth: 1,
        borderColor: '#333',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    portImg: {
        width: 100,
        height: 80,
        borderRadius: 12,
    },
    portInfoOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 4,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
    },
    portInfoTitle: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    portImgContainer: {
        position: 'relative',
        marginRight: 15,
    },
    removeImgBtn: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#e74c3c',
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.dark.background,
        zIndex: 10,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.dark.surface,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        height: '80%',
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    modalBody: {
        flex: 1,
    },
    modalImg: {
        width: '100%',
        height: 200,
        borderRadius: 16,
        marginBottom: 20,
    },
    modalSaveBtn: {
        backgroundColor: Colors.dark.primary,
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 40,
    },
    modalSaveBtnText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
    },
    subLabel: {
        color: Colors.dark.textMuted,
        fontSize: 11,
        marginLeft: 5,
    },
    addPortHint: {
        color: Colors.dark.textMuted,
        fontSize: 10,
        marginTop: 5,
        fontWeight: '600',
    }
});
