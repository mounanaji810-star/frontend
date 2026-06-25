import axios from "axios";

const BASE_URL = "http://localhost:8081";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request Interceptor ────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ───────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");

        if (!refreshToken) {
          localStorage.clear();
          window.location.href = "/login";
          return Promise.reject(error);
        }

        const response = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ══════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/signup", data),
  verify: (data) => api.post("/auth/verify", data),
  resend: (email) => api.post(`/auth/resend?email=${email}`),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  resetPassword: (data) => api.post("/auth/reset-password", data),
  requestReset: (data) => api.post("/auth/request-reset", data),
  logout: () => api.post("/auth/logout"),
  refresh: (data) => api.post("/auth/refresh", data),
  activate: (data) => api.post("/auth/activate", data),
};

// ══════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════
export const usersAPI = {
  getMe: () => api.get("/users/me"),
  updateProfile: (data) => api.put("/users/update-profile", data),
  changePassword: (data) => api.put("/users/change-password", data),
  deleteAccount: () => api.delete("/users/delete"),
  uploadProfilePicture: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/users/profile-picture", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getProfilePicture: () => api.get("/users/profile-picture"),
  deleteProfilePicture: () => api.delete("/users/profile-picture"),
};

// ══════════════════════════════════════════════
// ADMIN
// ══════════════════════════════════════════════
export const adminAPI = {
  // Users
  createUser: (data) => api.post("/admin/users", data),
  getAllUsers: () => api.get("/admin/users"),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleUser: (id) => api.patch(`/admin/users/${id}/toggle`),

  // Password Reset Requests
  getResetRequests: (status) =>
    api.get("/admin/reset-requests", { params: status ? { status } : {} }),
  approveResetRequest: (id) => api.post(`/admin/reset-requests/${id}/approve`),
  rejectResetRequest: (id) => api.post(`/admin/reset-requests/${id}/reject`),

  // Profile Picture
  uploadProfilePicture: (userId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/admin/users/${userId}/profile-picture`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  deleteProfilePicture: (userId) =>
    api.delete(`/admin/users/${userId}/profile-picture`),

  // Reclamations
  getAllReclamations: () => api.get("/admin/reclamations"),
  getReclamations: (params) => api.get("/admin/reclamations", { params }),
  getReclamationById: (id) => api.get(`/admin/reclamations/${id}`), // ✅ جديد
  assignTechnicien: (reclamationId, technicienId) =>
    api.patch(`/admin/reclamations/${reclamationId}/assign/${technicienId}`),
  updateReclamation: (id, data) => api.put(`/admin/reclamations/${id}`, data),
  deleteReclamation: (id) => api.delete(`/admin/reclamations/${id}`),
  updateReclamationStatus: (id, data) =>
    api.patch(`/admin/reclamations/${id}/status`, data),

  // Techniciens
  getAllTechniciens: () => api.get("/admin/techniciens"),
  getTechniciensByCategory: (categorieId) =>
    api.get(`/admin/techniciens/by-category/${categorieId}`),

  // Categories
  createCategorie: (data) => api.post("/admin/categories", data),
  getAllCategories: () => api.get("/admin/categories"),
  updateCategorie: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategorie: (id) => api.delete(`/admin/categories/${id}`),

  // SLA
  createOrUpdateSLA: (data) => api.post("/admin/sla", data),
  getAllSLA: () => api.get("/admin/sla"),
  deleteSLA: (id) => api.delete(`/admin/sla/${id}`),

  // Assets
  createDepartement: (data) => api.post("/admin/assets/departements", data),
  getAllDepartements: () => api.get("/admin/assets/departements"),
  updateDepartement: (id, data) =>
    api.put(`/admin/assets/departements/${id}`, data),
  deleteDepartement: (id) => api.delete(`/admin/assets/departements/${id}`),
  createLocalisation: (data) => api.post("/admin/assets/localisations", data),
  getAllLocalisations: () => api.get("/admin/assets/localisations"),
  deleteLocalisation: (id) => api.delete(`/admin/assets/localisations/${id}`),
  createMateriel: (data) => api.post("/admin/assets/materiels", data),
  getMaterielById: (id) => api.get(`/admin/assets/materiels/${id}`),
  getAllMateriels: () => api.get("/admin/assets/materiels"),
  updateMateriel: (id, data) => api.put(`/admin/assets/materiels/${id}`, data),
  deleteMateriel: (id) => api.delete(`/admin/assets/materiels/${id}`),
  getHistoriqueMateriel: (id) =>
    api.get(`/admin/assets/materiels/${id}/historique`),
  createLogiciel: (data) => api.post("/admin/assets/logiciels", data),
  getAllLogiciels: () => api.get("/admin/assets/logiciels"),
  updateLogiciel: (id, data) => api.put(`/admin/assets/logiciels/${id}`, data),
  deleteLogiciel: (id) => api.delete(`/admin/assets/logiciels/${id}`),

  // Commentaires
  getCommentaires: (id) =>
    api.get(`/admin/reclamations/${id}/commentaires`),
  addCommentaire: (id, data) =>
    api.post(`/admin/reclamations/${id}/commentaires`, data),
  updateCommentaire: (commentaireId, data) =>
    api.put(`/admin/commentaires/${commentaireId}`, data),
  deleteCommentaire: (commentaireId) =>
    api.delete(`/admin/commentaires/${commentaireId}`),

  // Fichiers
  getFichiers: (id) => api.get(`/admin/reclamations/${id}/fichiers`),
  deleteFichier: (id) => api.delete(`/admin/fichiers/${id}`),
  uploadFichier: (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/admin/reclamations/${id}/fichiers`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Workflow
  getAffectations: (id) =>
    api.get(`/admin/reclamations/${id}/affectations`),
  getHistoriqueStatut: (id) =>
    api.get(`/admin/reclamations/${id}/historique`),
  getJournal: (id) => api.get(`/admin/reclamations/${id}/journal`),
  getAllJournal: () => api.get("/admin/journal"),

  // Dashboard
  getDashboard: () => api.get("/admin/dashboard"),
};

// ══════════════════════════════════════════════
// AGENT
// ══════════════════════════════════════════════
export const agentAPI = {
  createReclamation: (data) => api.post("/agent/reclamations", data),
  getMyReclamations: () => api.get("/agent/reclamations"),
  getReclamationById: (id) => api.get(`/agent/reclamations/${id}`),
  updateReclamation: (id, data) => api.put(`/agent/reclamations/${id}`, data),
  cancelReclamation: (id) => api.patch(`/agent/reclamations/${id}/cancel`),
  updateReclamationStatus: (id, data) =>
    api.patch(`/agent/reclamations/${id}/status`, data),
  getCommentaires: (id) =>
    api.get(`/agent/reclamations/${id}/commentaires`),
  addCommentaire: (id, data) =>
    api.post(`/agent/reclamations/${id}/commentaires`, data),
  updateCommentaire: (reclamationId, commentaireId, data) =>
    api.put(
      `/agent/reclamations/${reclamationId}/commentaires/${commentaireId}`,
      data
    ),
  deleteCommentaire: (reclamationId, commentaireId) =>
    api.delete(
      `/agent/reclamations/${reclamationId}/commentaires/${commentaireId}`
    ),
  uploadFichier: (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/agent/reclamations/${id}/fichiers`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getFichiers: (id) => api.get(`/agent/reclamations/${id}/fichiers`),
  deleteFichier: (id) => api.delete(`/agent/fichiers/${id}`),
  getCategories: () => api.get("/agent/categories"),
  getMyMateriels: () => api.get("/agent/assets/materiels"),
  getMyLogiciels: () => api.get("/agent/assets/logiciels"),
  getDepartements: () => api.get("/agent/assets/departements"),
  getLocalisations: () => api.get("/agent/assets/localisations"),
};

// ══════════════════════════════════════════════
// TECHNICIEN
// ══════════════════════════════════════════════
export const technicienAPI = {
  getMyReclamations: () => api.get("/technicien/reclamations"),
  getMyAssignedReclamations: () =>
    api.get("/technicien/reclamations/assigned"),
  getReclamationById: (id) => api.get(`/technicien/reclamations/${id}`),
  updateStatus: (id, data) =>
    api.patch(`/technicien/reclamations/${id}/status`, data),
  updatePriorite: (id, data) =>
    api.patch(`/technicien/reclamations/${id}/priorite`, data),
  addCommentaire: (id, data) =>
    api.post(`/technicien/reclamations/${id}/commentaires`, data),
  getCommentaires: (id) =>
    api.get(`/technicien/reclamations/${id}/commentaires`),
  updateCommentaire: (reclamationId, commentaireId, data) =>
    api.put(
      `/technicien/reclamations/${reclamationId}/commentaires/${commentaireId}`,
      data
    ),
  deleteCommentaire: (reclamationId, commentaireId) =>
    api.delete(
      `/technicien/reclamations/${reclamationId}/commentaires/${commentaireId}`
    ),
  uploadFichier: (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/technicien/reclamations/${id}/fichiers`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getFichiers: (id) => api.get(`/technicien/reclamations/${id}/fichiers`),
  deleteFichier: (fichierId) =>
    api.delete(`/technicien/fichiers/${fichierId}`),
  getMyInterventions: () => api.get("/technicien/interventions"),
  createReport: (reclamationId, data) =>
    api.post(`/technicien/reclamations/${reclamationId}/intervention`, data),
  startIntervention: (id) =>
    api.patch(`/technicien/interventions/${id}/start`),
  terminerIntervention: (id) =>
    api.patch(`/technicien/interventions/${id}/terminer`),
  getHistoriqueStatut: (id) =>
    api.get(`/technicien/workflow/reclamations/${id}/historique`),
  getJournal: (id) =>
    api.get(`/technicien/workflow/reclamations/${id}/journal`),
};

// ══════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════
export const notificationsAPI = {
  getAll: () => api.get("/notifications"),
  getUnread: () => api.get("/notifications/unread"),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch("/notifications/read-all"),
};

export default api;