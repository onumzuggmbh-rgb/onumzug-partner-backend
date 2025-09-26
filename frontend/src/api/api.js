const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://dev-translator-1.preview.emergentagent.com/backend-php/public';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getToken() {
    return localStorage.getItem('token');
  }

  setToken(token) {
    localStorage.setItem('token', token);
  }

  removeToken() {
    localStorage.removeItem('token');
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}/api${endpoint}`;
    const token = this.getToken();

    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const requestOptions = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, requestOptions);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Authentication
  async login(email, password) {
    const response = await this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (response.access_token) {
      this.setToken(response.access_token);
    }
    
    return response;
  }

  async register(userData) {
    return this.makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout() {
    try {
      await this.makeRequest('/auth/logout', { method: 'POST' });
    } finally {
      this.removeToken();
    }
  }

  async getMe() {
    return this.makeRequest('/auth/me');
  }

  async changePassword(currentPassword, newPassword, newPasswordConfirmation) {
    return this.makeRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: newPasswordConfirmation
      }),
    });
  }

  // Jobs
  async getJobs() {
    return this.makeRequest('/jobs');
  }

  async createJob(jobData) {
    return this.makeRequest('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  }

  async updateJob(id, jobData) {
    return this.makeRequest(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(jobData),
    });
  }

  async deleteJob(id) {
    return this.makeRequest(`/jobs/${id}`, {
      method: 'DELETE',
    });
  }

  async expressInterest(jobId) {
    return this.makeRequest(`/jobs/${jobId}/interest`, {
      method: 'POST',
    });
  }

  async approveJob(jobId) {
    return this.makeRequest(`/jobs/${jobId}/approve`, {
      method: 'POST',
    });
  }

  async rejectJob(jobId) {
    return this.makeRequest(`/jobs/${jobId}/reject`, {
      method: 'POST',
    });
  }

  // Partners
  async getPartners() {
    return this.makeRequest('/partners');
  }

  async createPartner(partnerData) {
    return this.makeRequest('/partners', {
      method: 'POST',
      body: JSON.stringify(partnerData),
    });
  }

  async updatePartner(id, partnerData) {
    return this.makeRequest(`/partners/${id}`, {
      method: 'PUT',
      body: JSON.stringify(partnerData),
    });
  }

  async deletePartner(id) {
    return this.makeRequest(`/partners/${id}`, {
      method: 'DELETE',
    });
  }

  async getAdminUsers() {
    return this.makeRequest('/admin-users');
  }

  // Messages
  async getMessages() {
    return this.makeRequest('/messages');
  }

  async sendMessage(messageData) {
    return this.makeRequest('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async markMessageAsRead(messageId) {
    return this.makeRequest(`/messages/${messageId}/read`, {
      method: 'PUT',
    });
  }

  async deleteMessage(messageId) {
    return this.makeRequest(`/messages/${messageId}`, {
      method: 'DELETE',
    });
  }

  async getUnreadCount() {
    return this.makeRequest('/messages/unread/count');
  }

  // Invoices (Rechnungen)
  async getInvoices() {
    return this.makeRequest('/rechnungen');
  }

  async createInvoice(invoiceData) {
    return this.makeRequest('/rechnungen', {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    });
  }

  async updateInvoice(id, invoiceData) {
    return this.makeRequest(`/rechnungen/${id}`, {
      method: 'PUT',
      body: JSON.stringify(invoiceData),
    });
  }

  async deleteInvoice(id) {
    return this.makeRequest(`/rechnungen/${id}`, {
      method: 'DELETE',
    });
  }

  async uploadInvoicePdf(invoiceId, file) {
    const formData = new FormData();
    formData.append('pdf', file);

    return fetch(`${this.baseURL}/api/rechnungen/${invoiceId}/upload-pdf`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
      body: formData,
    }).then(response => response.json());
  }

  // Analytics
  async getDashboardAnalytics() {
    return this.makeRequest('/analytics/dashboard');
  }

  async getJobsByMonth() {
    return this.makeRequest('/analytics/jobs-by-month');
  }

  async getPartnerPerformance() {
    return this.makeRequest('/analytics/partner-performance');
  }
}

export default new ApiService();