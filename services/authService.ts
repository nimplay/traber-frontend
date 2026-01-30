import AsyncStorage from '@react-native-async-storage/async-storage';

// Use your machine's local IP to ensure connectivity from physical devices and emulators
// Updated with detected IP: 192.168.0.166
const API_URL = 'http://192.168.0.166:8000'; // Edit this if your local IP changes
console.log(`[AuthService] API_URL: ${API_URL}`);

export const authService = {
    init: async () => {
        // No longer needs local init, but kept for interface compatibility
    },

    saveToDisk: async () => {
        // Handled by backend now
    },

    login: async (email: string, password: string) => {
        try {
            console.log(`[AuthService] Attempting login for ${email} at ${API_URL}`);
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                console.error(`[AuthService] Login failed with status ${response.status}`);
                return null;
            }
            const data = await response.json();
            console.log(`[AuthService] Login successful for ${data.name}`);
            return data;
        } catch (error) {
            console.error("[AuthService] Login network error:", error);
            return null;
        }
    },

    register: async (userData: any) => {
        // Implementation for registration on backend could be added here
        return null;
    },

    getUsers: () => [],

    getProviderById: async (id: string) => {
        try {
            const response = await fetch(`${API_URL}/providers/${id}`);
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error("GetProviderById error", error);
            return null;
        }
    },

    getProviders: async () => {
        try {
            console.log(`[AuthService] Fetching providers from ${API_URL}`);
            const response = await fetch(`${API_URL}/providers`);
            if (!response.ok) {
                console.error(`[AuthService] GetProviders failed with status ${response.status}`);
                return [];
            }
            const data = await response.json();
            console.log(`[AuthService] Successfully fetched ${data.length} providers`);
            return data;
        } catch (error) {
            console.error("[AuthService] GetProviders network error:", error);
            return [];
        }
    },

    updateProfile: async (userId: string, updates: any) => {
        try {
            const response = await fetch(`${API_URL}/users/${userId}/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error("Update profile error", error);
            return null;
        }
    },

    getPortfolio: async (userId: string) => {
        // En un backend real, el perfil del proveedor ya trae el portafolio embebido
        const provider = await authService.getProviderById(userId);
        return provider?.portfolio || [];
    },

    updatePortfolio: async (userId: string, portfolio: any[]) => {
        try {
            const response = await fetch(`${API_URL}/users/${userId}/portfolio`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(portfolio)
            });
            return response.ok;
        } catch (error) {
            console.error("Update portfolio error", error);
            return false;
        }
    },

    createJobRequest: async (userId: string, requestData: any) => {
        try {
            const response = await fetch(`${API_URL}/job-requests?userId=${userId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error("Create job request error", error);
            return null;
        }
    },

    getJobRequests: async (type?: string) => {
        try {
            const url = type && type !== 'all'
                ? `${API_URL}/job-requests?type=${type}`
                : `${API_URL}/job-requests`;
            const response = await fetch(url);
            if (!response.ok) return [];
            return await response.json();
        } catch (error) {
            console.error("Get job requests error", error);
            return [];
        }
    },

    getUserRequests: async (userId: string) => {
        try {
            const response = await fetch(`${API_URL}/users/${userId}/requests`);
            if (!response.ok) return [];
            return await response.json();
        } catch (error) {
            console.error("Get user requests error", error);
            return [];
        }
    },

    getJobRequestById: async (jobId: string) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}`);
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error("Get job request by ID error", error);
            return null;
        }
    },

    updateJobStatus: async (jobId: string, status: string) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}/status?status=${status}`, {
                method: 'PUT'
            });
            return response.ok;
        } catch (error) {
            console.error("Update job status error", error);
            return false;
        }
    },

    acceptJob: async (jobId: string, providerId: string) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}/accept?provider_id=${providerId}`, {
                method: 'PUT'
            });
            return response.ok;
        } catch (error) {
            console.error("Accept job error", error);
            return false;
        }
    },

    applyToJob: async (jobId: string, providerId: string) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}/apply?provider_id=${providerId}`, {
                method: 'PUT'
            });
            return response.ok;
        } catch (error) {
            console.error("Apply job error", error);
            return false;
        }
    },

    assignProvider: async (jobId: string, providerId: string) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}/assign?provider_id=${providerId}`, {
                method: 'PUT'
            });
            return response.ok;
        } catch (error) {
            console.error("Assign provider error", error);
            return false;
        }
    },

    sendProposal: async (jobId: string, payload: { milestones: any[], budget_final: number, proposal_status: string }) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}/proposal`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            return response.ok;
        } catch (error) {
            console.error("Send proposal error", error);
            return false;
        }
    },

    updateJobRequest: async (jobId: string, requestData: any) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error("Update job request error", error);
            return null;
        }
    },

    deleteJobRequest: async (jobId: string) => {
        try {
            const response = await fetch(`${API_URL}/job-requests/${jobId}`, {
                method: 'DELETE'
            });
            return response.ok;
        } catch (error) {
            console.error("Delete job request error", error);
            return false;
        }
    },

    getServices: async () => {
        try {
            const response = await fetch(`${API_URL}/services`);
            if (!response.ok) return [];
            return await response.json();
        } catch (error) {
            console.error("GetServices network error:", error);
            return [];
        }
    }
};
