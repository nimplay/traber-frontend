import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ArrowLeft, Camera, DollarSign, Banknote, MapPin, ChevronDown, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

interface Service {
    id: string;
    name: string;
    slug: string;
    icon: string;
}

export default function RequestScreen() {
    const router = useRouter();
    const { serviceType, providerId, requestType: initialRequestType, jobId, mode } = useLocalSearchParams();
    const isEditMode = mode === 'edit' && !!jobId;
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState<'USD' | 'VES'>('USD');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [services, setServices] = useState<Service[]>([]);
    const [selectedService, setSelectedService] = useState<string>(serviceType as string || '');
    const [isLoadingServices, setIsLoadingServices] = useState(true);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const fetchedServices = await authService.getServices();
                setServices(fetchedServices);
            } catch (error) {
                console.error("Error fetching services", error);
            } finally {
                setIsLoadingServices(false);
            }
        };
        fetchServices();
    }, []);

    useEffect(() => {
        if (isEditMode) {
            const fetchJobData = async () => {
                const job = await authService.getJobRequestById(jobId as string);
                if (job) {
                    setTitle(job.title);
                    setDescription(job.description);
                    setAmount(job.budget_min.toString());
                    setSelectedService(job.type);
                    if (job.images) setImages(job.images);
                }
            };
            fetchJobData();
        }
    }, [isEditMode, jobId]);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImages([...images, result.assets[0].uri]);
        }
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{isEditMode ? 'Editar Solicitud' : 'Nueva Solicitud'}</Text>
            </View>

            {initialRequestType === 'direct' && (
                <View style={styles.directHireBanner}>
                    <MapPin color={Colors.dark.primary} size={16} />
                    <Text style={styles.directHireText}>Contratación Directa</Text>
                </View>
            )}

            <ScrollView style={styles.content}>
                <Text style={styles.label}>Tipo de Servicio</Text>
                <View style={styles.servicesContainer}>
                    {isLoadingServices ? (
                        <ActivityIndicator color={Colors.dark.primary} />
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.serviceScroll}>
                            {services.map((service) => (
                                <TouchableOpacity
                                    key={service.id}
                                    style={[
                                        styles.serviceChip,
                                        selectedService === service.slug && styles.serviceChipActive
                                    ]}
                                    onPress={() => setSelectedService(service.slug)}
                                >
                                    <Text style={[
                                        styles.serviceChipText,
                                        selectedService === service.slug && styles.serviceChipTextActive
                                    ]}>
                                        {service.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </View>

                <Text style={styles.label}>Título de la solicitud</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej. Reparar tubería de cocina"
                    placeholderTextColor={Colors.dark.textMuted}
                    value={title}
                    onChangeText={setTitle}
                />

                <Text style={styles.label}>Describe el problema</Text>
                <TextInput
                    style={styles.textArea}
                    placeholder="Describe los detalles de lo que necesitas..."
                    placeholderTextColor={Colors.dark.textMuted}
                    multiline
                    numberOfLines={4}
                    value={description}
                    onChangeText={setDescription}
                />

                <Text style={styles.label}>Fotos (Opcional)</Text>
                <ScrollView horizontal style={styles.imageScroll} showsHorizontalScrollIndicator={false}>
                    <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                        <Camera color={Colors.dark.primary} size={28} />
                        <Text style={styles.uploadText}>+ Foto</Text>
                    </TouchableOpacity>
                    {images.map((uri, index) => (
                        <View key={index} style={styles.imageWrapper}>
                            <Image source={{ uri }} style={styles.imagePreview} />
                            <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(index)}>
                                <X size={12} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </ScrollView>

                <Text style={styles.label}>Tu Presupuesto Estimado</Text>
                <View style={styles.budgetRow}>
                    <View style={styles.currencyToggle}>
                        <TouchableOpacity
                            style={[styles.currencyBtn, currency === 'USD' && styles.currencyBtnActive]}
                            onPress={() => setCurrency('USD')}
                        >
                            <Text style={[styles.currencyText, currency === 'USD' && styles.currencyTextActive]}>USD</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.currencyBtn, currency === 'VES' && styles.currencyBtnActive]}
                            onPress={() => setCurrency('VES')}
                        >
                            <Text style={[styles.currencyText, currency === 'VES' && styles.currencyTextActive]}>VES</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.amountInputContainer}>
                        {currency === 'USD' ? <DollarSign size={20} color={Colors.dark.success} /> : <Banknote size={20} color={Colors.dark.success} />}
                        <TextInput
                            style={styles.amountInput}
                            placeholder="0.00"
                            placeholderTextColor="#555"
                            keyboardType="numeric"
                            value={amount}
                            onChangeText={setAmount}
                        />
                    </View>
                </View>
                <Text style={styles.helperText}>
                    {currency === 'VES' ? 'Los profesionales verán el monto en Bolívares.' : 'Monto referencia en Dólares.'}
                </Text>

                <TouchableOpacity
                    style={[styles.submitButton, isSubmitting && { opacity: 0.7 }]}
                    onPress={async () => {
                        if (!user || isSubmitting) return;
                        if (!selectedService) {
                            alert("Por favor selecciona un tipo de servicio");
                            return;
                        }
                        if (!title || !description || !amount) {
                            alert("Por favor rellena todos los campos");
                            return;
                        }

                        setIsSubmitting(true);
                        try {
                            const location = await Location.getCurrentPositionAsync({});
                            const requestData = {
                                title,
                                description,
                                type: selectedService,
                                budget_min: parseFloat(amount),
                                budget_max: parseFloat(amount) * 1.2,
                                latitude: location.coords.latitude,
                                longitude: location.coords.longitude,
                                request_type: initialRequestType || 'open',
                                images: images,
                                providerId: providerId || null
                            };

                            let result;
                            if (isEditMode) {
                                result = await authService.updateJobRequest(jobId as string, requestData);
                            } else {
                                result = await authService.createJobRequest(user.id, requestData);
                            }

                            if (result) {
                                const successMsg = isEditMode
                                    ? "¡Solicitud actualizada exitosamente!"
                                    : (initialRequestType === 'direct'
                                        ? "¡Solicitud directa enviada! El profesional será notificado."
                                        : "¡Solicitud publicada! Los profesionales cercanos la verán en su mapa.");
                                alert(successMsg);
                                router.replace('/my-services');
                            } else {
                                alert(isEditMode ? "Error al actualizar la solicitud" : "Error al publicar la solicitud");
                            }
                        } catch (err) {
                            console.error(err);
                            alert("Error de ubicación o servidor");
                        } finally {
                            setIsSubmitting(false);
                        }
                    }}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <>
                            <Text style={styles.submitButtonText}>{isEditMode ? 'Actualizar Solicitud' : 'Publicar Solicitud'}</Text>
                            <Text style={styles.submitSubText}>
                                {isEditMode ? 'Los cambios se reflejarán inmediatamente' : 'Aparecerá en el mapa de profesionales'}
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    header: { padding: 20, paddingTop: 60, flexDirection: 'row', alignItems: 'center' },
    backButton: { padding: 8, backgroundColor: Colors.dark.surface, borderRadius: 12 },
    headerTitle: { color: Colors.dark.text, fontSize: 20, fontWeight: 'bold', marginLeft: 15 },
    content: { padding: 20 },
    label: { color: Colors.dark.textMuted, fontSize: 14, marginTop: 25, marginBottom: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
    textArea: {
        backgroundColor: Colors.dark.surface,
        color: Colors.dark.text,
        padding: 15,
        borderRadius: 16,
        fontSize: 16,
        minHeight: 100,
        textAlignVertical: 'top'
    },
    imageScroll: { flexDirection: 'row', marginTop: 5 },
    uploadButton: {
        width: 100,
        height: 100,
        backgroundColor: 'rgba(102, 252, 241, 0.1)',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.dark.primary,
        borderStyle: 'dashed',
        marginRight: 15,
    },
    uploadText: { color: Colors.dark.primary, marginTop: 8, fontSize: 13, fontWeight: '600' },
    imageWrapper: { position: 'relative', marginRight: 15 },
    imagePreview: { width: 100, height: 100, borderRadius: 16, borderWidth: 1, borderColor: '#333' },
    removeImageBtn: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: '#e74c3c',
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fff',
        zIndex: 10,
    },

    budgetRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    currencyToggle: {
        backgroundColor: Colors.dark.surface,
        flexDirection: 'row',
        borderRadius: 12,
        padding: 4,
    },
    currencyBtn: {
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 10,
    },
    currencyBtnActive: {
        backgroundColor: '#333',
    },
    currencyText: {
        color: '#777',
        fontWeight: 'bold',
    },
    currencyTextActive: {
        color: '#fff',
    },
    amountInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.surface,
        borderRadius: 16,
        paddingHorizontal: 15,
        height: 50,
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    amountInput: {
        flex: 1,
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    helperText: {
        color: '#666',
        fontSize: 12,
        marginTop: 8,
        marginLeft: 5,
    },
    submitButton: {
        backgroundColor: Colors.dark.primary,
        padding: 20,
        borderRadius: 16,
        marginTop: 50,
        alignItems: 'center',
        marginBottom: 50,
        shadowColor: Colors.dark.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    submitButtonText: { color: '#0B0C10', fontSize: 18, fontWeight: 'bold' },
    submitSubText: { color: '#1F2833', fontSize: 13, marginTop: 4, fontWeight: '500' },
    input: {
        backgroundColor: Colors.dark.surface,
        color: Colors.dark.text,
        padding: 15,
        borderRadius: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    directHireBanner: {
        backgroundColor: 'rgba(102, 252, 241, 0.1)',
        marginHorizontal: 20,
        padding: 12,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderColor: 'rgba(102, 252, 241, 0.2)',
    },
    directHireText: {
        color: Colors.dark.primary,
        fontSize: 14,
        fontWeight: 'bold',
    },
    servicesContainer: {
        marginTop: 5,
        marginBottom: 5,
    },
    serviceScroll: {
        flexDirection: 'row',
    },
    serviceChip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: Colors.dark.surface,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#333',
    },
    serviceChipActive: {
        backgroundColor: 'rgba(102, 252, 241, 0.2)',
        borderColor: Colors.dark.primary,
    },
    serviceChipText: {
        color: '#777',
        fontWeight: '600',
    },
    serviceChipTextActive: {
        color: Colors.dark.primary,
    }
});
