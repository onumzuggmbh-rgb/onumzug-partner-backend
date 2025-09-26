import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Textarea } from './components/ui/textarea';
import { Label } from './components/ui/label';
import { toast, Toaster } from 'sonner';
import { 
  Users, 
  Briefcase, 
  MessageCircle, 
  BarChart3, 
  LogOut, 
  Plus,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Building,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
  Trash2,
  Edit,
  ThumbsUp,
  ThumbsDown,
  Heart,
  FileText,
  Upload,
  Download,
  Euro,
  Settings,
  Lock
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Helper functions
const getStatusColor = (status) => {
  switch (status) {
    case 'offen': return 'bg-green-100 text-green-800';
    case 'unter_pruefung': return 'bg-yellow-100 text-yellow-800';
    case 'genehmigt': return 'bg-blue-100 text-blue-800';
    case 'abgelehnt': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'offen': return <CheckCircle className="h-4 w-4" />;
    case 'unter_pruefung': return <Clock className="h-4 w-4" />;
    case 'genehmigt': return <ThumbsUp className="h-4 w-4" />;
    case 'abgelehnt': return <ThumbsDown className="h-4 w-4" />;
    default: return <Clock className="h-4 w-4" />;
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'offen': return 'Offen';
    case 'unter_pruefung': return 'Unter Prüfung';
    case 'genehmigt': return 'Genehmigt';
    case 'abgelehnt': return 'Abgelehnt';
    default: return status;
  }
};

// Auth Context
const AuthContext = React.createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API}/auth/login`, { email, password });
      const { access_token, user: userData } = response.data;
      
      localStorage.setItem('token', access_token);
      setToken(access_token);
      setUser(userData);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      toast.success('Erfolgreich angemeldet!');
      return true;
    } catch (error) {
      toast.error('Falsche E-Mail oder Passwort');
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API}/auth/register`, userData);
      const { access_token, user: newUser } = response.data;
      
      localStorage.setItem('token', access_token);
      setToken(access_token);
      setUser(newUser);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      toast.success('Konto erfolgreich erstellt!');
      return true;
    } catch (error) {
      toast.error('Registrierung fehlgeschlagen');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Components
function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'partner',
    firmenname: '',
    telefon: ''
  });
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      await login(formData.email, formData.password);
    } else {
      await register(formData);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-orange-50">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <img 
              src="https://customer-assets.emergentagent.com/job_movers-hub-1/artifacts/hiynv3hg_%D9%85%D9%81%D8%B1%D8%BA.png" 
              alt="On Umzug Logo" 
              className="h-16 w-auto"
            />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">
            Partner Portal
          </CardTitle>
          <CardDescription className="text-gray-600">
            {isLogin ? 'Anmeldung zur Partner-Plattform' : 'Neues Konto erstellen'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">E-Mail</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="password">Passwort</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            {!isLogin && (
              <>
                <div>
                  <Label htmlFor="role">Kontotyp</Label>
                  <Select name="role" onValueChange={(value) => setFormData({...formData, role: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Kontotyp auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrator</SelectItem>
                      <SelectItem value="partner">Partner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.role === 'admin' ? (
                  <div>
                    <Label htmlFor="full_name">Vollständiger Name</Label>
                    <Input
                      id="full_name"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="firmenname">Firmenname</Label>
                      <Input
                        id="firmenname"
                        name="firmenname"
                        value={formData.firmenname}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="telefon">Telefon</Label>
                      <Input
                        id="telefon"
                        name="telefon"
                        value={formData.telefon}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </>
                )}
              </>
            )}

            <Button type="submit" className="w-full">
              {isLogin ? 'Anmelden' : 'Konto erstellen'}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? 'Neues Konto erstellen' : 'Bereits ein Konto? Anmelden'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [jobs, setJobs] = useState([]);
  const [partners, setPartners] = useState([]);
  const [messages, setMessages] = useState([]);
  const [rechnungen, setRechnungen] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [adminUsers, setAdminUsers] = useState([]);
  const [isCreateJobOpen, setIsCreateJobOpen] = useState(false);
  const [isCreatePartnerOpen, setIsCreatePartnerOpen] = useState(false);
  const [isCreateRechnungOpen, setIsCreateRechnungOpen] = useState(false);
  const [isEditJobOpen, setIsEditJobOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [isMessageOpen, setIsMessageOpen] = useState(false);

  useEffect(() => {
    fetchJobs();
    fetchMessages();
    fetchRechnungen();
    if (user?.role === 'admin') {
      fetchPartners();
      fetchAnalytics();
    } else {
      // Partners need to know admin users to send messages
      fetchAdminUsers();
    }
  }, [user]);

  const fetchJobs = async () => {
    try {
      const response = await axios.get(`${API}/jobs`);
      setJobs(response.data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    }
  };

  const fetchPartners = async () => {
    try {
      const response = await axios.get(`${API}/partners`);
      setPartners(response.data);
    } catch (error) {
      console.error('Failed to fetch partners:', error);
    }
  };

  const fetchAdminUsers = async () => {
    try {
      // We'll create an endpoint to get admin users for partners
      const response = await axios.get(`${API}/admin-users`);
      setAdminUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch admin users:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const fetchRechnungen = async () => {
    try {
      const response = await axios.get(`${API}/rechnungen`);
      setRechnungen(response.data);
    } catch (error) {
      console.error('Failed to fetch rechnungen:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API}/analytics/dashboard`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setIsEditJobOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img 
              src="https://customer-assets.emergentagent.com/job_movers-hub-1/artifacts/hiynv3hg_%D9%85%D9%81%D8%B1%D8%BA.png" 
              alt="On Umzug Logo" 
              className="h-12 w-auto"
            />
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-primary">Partner Portal</h1>
              <Badge variant="secondary" className="w-fit">
                {user?.role === 'admin' ? 'Administrator' : 'Partner'}
              </Badge>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex flex-col items-end">
              <span className="text-sm font-medium text-gray-900">
                Willkommen
              </span>
              <span className="text-xs text-gray-500">
                {user?.role === 'admin' ? user?.full_name : user?.firmenname}
              </span>
            </div>
            <Button variant="ghost" onClick={logout} className="hover:bg-red-50 hover:text-red-700">
              <LogOut className="h-4 w-4" />
              <span className="ml-2 hidden md:inline">Abmelden</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-gradient-to-b from-gray-50 to-gray-100 border-r border-gray-200 min-h-screen">
          <nav className="p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-1 gap-2 h-auto bg-transparent">
                <TabsTrigger 
                  value="dashboard" 
                  className="w-full justify-start hover:bg-blue-50 hover:text-blue-900 data-[state=active]:bg-[#00AEEF] data-[state=active]:text-white data-[state=active]:border-[#00AEEF] data-[state=active]:shadow-lg data-[state=active]:font-bold transition-all duration-200"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger 
                  value="jobs" 
                  className="w-full justify-start hover:bg-blue-50 hover:text-blue-900 data-[state=active]:bg-[#00AEEF] data-[state=active]:text-white data-[state=active]:border-[#00AEEF] data-[state=active]:shadow-lg data-[state=active]:font-bold transition-all duration-200"
                >
                  <Briefcase className="h-4 w-4 mr-2" />
                  Aufträge
                </TabsTrigger>
                {user?.role === 'admin' && (
                  <TabsTrigger 
                    value="partners" 
                    className="w-full justify-start hover:bg-blue-50 hover:text-blue-900 data-[state=active]:bg-[#00AEEF] data-[state=active]:text-white data-[state=active]:border-[#00AEEF] data-[state=active]:shadow-lg data-[state=active]:font-bold transition-all duration-200"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Partner
                  </TabsTrigger>
                )}
                <TabsTrigger 
                  value="messages" 
                  className="w-full justify-start hover:bg-blue-50 hover:text-blue-900 data-[state=active]:bg-[#00AEEF] data-[state=active]:text-white data-[state=active]:border-[#00AEEF] data-[state=active]:shadow-lg data-[state=active]:font-bold transition-all duration-200"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Nachrichten
                </TabsTrigger>
                <TabsTrigger 
                  value="rechnungen" 
                  className="w-full justify-start hover:bg-blue-50 hover:text-blue-900 data-[state=active]:bg-[#00AEEF] data-[state=active]:text-white data-[state=active]:border-[#00AEEF] data-[state=active]:shadow-lg data-[state=active]:font-bold transition-all duration-200"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Rechnungen
                </TabsTrigger>
                <TabsTrigger 
                  value="settings" 
                  className="w-full justify-start hover:bg-blue-50 hover:text-blue-900 data-[state=active]:bg-[#00AEEF] data-[state=active]:text-white data-[state=active]:border-[#00AEEF] data-[state=active]:shadow-lg data-[state=active]:font-bold transition-all duration-200"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Einstellungen
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} className="w-full">
            {/* Dashboard Tab */}
            <TabsContent value="dashboard" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Dashboard</h2>
              </div>

              {user?.role === 'admin' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Alle Aufträge</p>
                          <p className="text-3xl font-bold text-primary">{analytics.total_jobs || 0}</p>
                        </div>
                        <Briefcase className="h-8 w-8 text-primary" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Offene Aufträge</p>
                          <p className="text-3xl font-bold text-green-500">{analytics.open_jobs || 0}</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Unter Prüfung</p>
                          <p className="text-3xl font-bold text-yellow-500">{analytics.under_review_jobs || 0}</p>
                        </div>
                        <Clock className="h-8 w-8 text-yellow-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Genehmigt</p>
                          <p className="text-3xl font-bold text-blue-500">{analytics.approved_jobs || 0}</p>
                        </div>
                        <ThumbsUp className="h-8 w-8 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Recent Jobs */}
              <Card>
                <CardHeader>
                  <CardTitle>Aktuelle Aufträge</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {jobs.slice(0, 5).map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{job.name}</h4>
                          <p className="text-sm text-gray-600">{job.telefon}</p>
                          <div className="flex items-center mt-2 text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-1" />
                            {new Date(job.umzugsdatum).toLocaleDateString('de-DE')}
                          </div>
                        </div>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusIcon(job.status)}
                          <span className="ml-1">{getStatusText(job.status)}</span>
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Jobs Tab */}
            <TabsContent value="jobs" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Aufträge</h2>
                {user?.role === 'admin' && (
                  <CreateJobDialog 
                    isOpen={isCreateJobOpen} 
                    setIsOpen={setIsCreateJobOpen}
                    onJobCreated={fetchJobs}
                  />
                )}
              </div>

              {/* Jobs Tabs - Separate sections */}
              <Tabs defaultValue="offene" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="offene" className="text-center">
                    <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                    Offene Angebote
                    <Badge variant="outline" className="ml-2 bg-green-50 text-green-700">
                      {jobs.filter(job => job.status === 'offen').length}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger value="warten" className="text-center">
                    <Clock className="h-4 w-4 mr-2 text-yellow-500" />
                    Warten auf Genehmigung
                    <Badge variant="outline" className="ml-2 bg-yellow-50 text-yellow-700">
                      {jobs.filter(job => job.status === 'unter_pruefung').length}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger value="gewonnen" className="text-center">
                    <ThumbsUp className="h-4 w-4 mr-2 text-blue-500" />
                    Gewonnene Angebote
                    <Badge variant="outline" className="ml-2 bg-blue-50 text-blue-700">
                      {jobs.filter(job => job.status === 'genehmigt').length}
                    </Badge>
                  </TabsTrigger>
                </TabsList>

                {/* Offene Angebote */}
                <TabsContent value="offene" className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <h3 className="text-lg font-semibold text-green-800 mb-2">Offene Angebote</h3>
                    <p className="text-green-700 text-sm">
                      {user?.role === 'admin' 
                        ? 'Diese Aufträge sind für alle Partner sichtbar und warten auf Interessensbekundungen.'
                        : 'Diese Aufträge sind verfügbar. Klicken Sie auf "Ich bin interessiert" um sich zu bewerben.'
                      }
                    </p>
                  </div>
                  
                  <div className="grid gap-4">
                    {jobs.filter(job => job.status === 'offen').map((job) => (
                      <JobCard 
                        key={job.id} 
                        job={job} 
                        user={user} 
                        partners={partners} 
                        onUpdate={fetchJobs}
                        onEditJob={handleEditJob}
                        section="offen"
                      />
                    ))}
                    {jobs.filter(job => job.status === 'offen').length === 0 && (
                      <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                        <CheckCircle className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        Keine offenen Angebote vorhanden
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Warten auf Genehmigung */}
                <TabsContent value="warten" className="space-y-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <h3 className="text-lg font-semibold text-yellow-800 mb-2">Warten auf Genehmigung</h3>
                    <p className="text-yellow-700 text-sm">
                      {user?.role === 'admin' 
                        ? 'Diese Aufträge haben interessierte Partner. Sie können diese genehmigen oder ablehnen.'
                        : 'Diese Aufträge warten auf die Genehmigung der Verwaltung. Sie haben Ihr Interesse bekundet.'
                      }
                    </p>
                  </div>
                  
                  <div className="grid gap-4">
                    {jobs.filter(job => 
                      job.status === 'unter_pruefung' && 
                      (user?.role === 'admin' || job.interested_partner_id === user.id)
                    ).map((job) => (
                      <JobCard 
                        key={job.id} 
                        job={job} 
                        user={user} 
                        partners={partners} 
                        onUpdate={fetchJobs}
                        onEditJob={handleEditJob}
                        section="warten"
                      />
                    ))}
                    {jobs.filter(job => 
                      job.status === 'unter_pruefung' && 
                      (user?.role === 'admin' || job.interested_partner_id === user.id)
                    ).length === 0 && (
                      <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                        <Clock className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        Keine Aufträge warten auf Genehmigung
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Gewonnene Angebote */}
                <TabsContent value="gewonnen" className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">Gewonnene Angebote</h3>
                    <p className="text-blue-700 text-sm">
                      {user?.role === 'admin' 
                        ? 'Diese Aufträge wurden genehmigt und sind Partnern zugewiesen.'
                        : 'Herzlichen Glückwunsch! Diese Aufträge wurden Ihnen zugewiesen.'
                      }
                    </p>
                  </div>
                  
                  <div className="grid gap-4">
                    {jobs.filter(job => 
                      job.status === 'genehmigt' && 
                      (user?.role === 'admin' || job.approved_partner_id === user.id)
                    ).map((job) => (
                      <JobCard 
                        key={job.id} 
                        job={job} 
                        user={user} 
                        partners={partners} 
                        onUpdate={fetchJobs}
                        onEditJob={handleEditJob}
                        section="gewonnen"
                      />
                    ))}
                    {jobs.filter(job => 
                      job.status === 'genehmigt' && 
                      (user?.role === 'admin' || job.approved_partner_id === user.id)
                    ).length === 0 && (
                      <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                        <ThumbsUp className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        Keine gewonnenen Angebote
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* Partners Tab */}
            {user?.role === 'admin' && (
              <TabsContent value="partners" className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-bold">Partner</h2>
                  <CreatePartnerDialog 
                    isOpen={isCreatePartnerOpen} 
                    setIsOpen={setIsCreatePartnerOpen}
                    onPartnerCreated={fetchPartners}
                  />
                </div>

                <div className="grid gap-4">
                  {partners.map((partner) => (
                    <PartnerCard 
                      key={partner.id} 
                      partner={partner} 
                      onUpdate={fetchPartners}
                    />
                  ))}
                </div>
              </TabsContent>
            )}

            {/* Messages Tab */}
            <TabsContent value="messages" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Nachrichten</h2>
                <SendMessageDialog 
                  isOpen={isMessageOpen} 
                  setIsOpen={setIsMessageOpen}
                  partners={partners}
                  adminUsers={adminUsers}
                  user={user}
                  onMessageSent={fetchMessages}
                />
              </div>

              <div className="grid gap-4">
                {messages.map((message) => (
                  <MessageCard key={message.id} message={message} currentUser={user} />
                ))}
                {messages.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Keine Nachrichten vorhanden
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Rechnungen Tab */}
            <TabsContent value="rechnungen" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Rechnungen</h2>
                {user?.role === 'admin' && (
                  <CreateRechnungDialog 
                    isOpen={isCreateRechnungOpen} 
                    setIsOpen={setIsCreateRechnungOpen}
                    partners={partners}
                    onRechnungCreated={fetchRechnungen}
                  />
                )}
              </div>

              <div className="grid gap-4">
                {rechnungen.map((rechnung) => (
                  <RechnungCard 
                    key={rechnung.id} 
                    rechnung={rechnung} 
                    user={user}
                    partners={partners}
                    onUpdate={fetchRechnungen}
                  />
                ))}
                {rechnungen.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                    Keine Rechnungen vorhanden
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Einstellungen</h2>
              </div>

              <div className="grid gap-6 max-w-2xl">
                {/* Password Change Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Lock className="h-5 w-5 mr-2" />
                      Passwort ändern
                    </CardTitle>
                    <CardDescription>
                      Ändern Sie Ihr Anmeldepasswort für mehr Sicherheit
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PasswordChangeForm />
                  </CardContent>
                </Card>

                {/* Profile Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Building className="h-5 w-5 mr-2" />
                      Profil-Informationen
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm font-medium text-gray-500">E-Mail</Label>
                        <p className="text-lg">{user?.email}</p>
                      </div>
                      {user?.role === 'partner' && (
                        <>
                          <div>
                            <Label className="text-sm font-medium text-gray-500">Firmenname</Label>
                            <p className="text-lg">{user?.firmenname}</p>
                          </div>
                          {user?.telefon && (
                            <div>
                              <Label className="text-sm font-medium text-gray-500">Telefon</Label>
                              <p className="text-lg">{user?.telefon}</p>
                            </div>
                          )}
                        </>
                      )}
                      {user?.role === 'admin' && (
                        <div>
                          <Label className="text-sm font-medium text-gray-500">Name</Label>
                          <p className="text-lg">{user?.full_name}</p>
                        </div>
                      )}
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Rolle</Label>
                        <Badge variant="outline">
                          {user?.role === 'admin' ? 'Administrator' : 'Partner'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>

        {/* Edit Job Dialog */}
        {editingJob && (
          <EditJobDialog 
            isOpen={isEditJobOpen} 
            setIsOpen={setIsEditJobOpen}
            job={editingJob}
            onJobUpdated={fetchJobs}
          />
        )}
      </div>
    </div>
  );
}

function EditJobDialog({ isOpen, setIsOpen, job, onJobUpdated }) {
  const [formData, setFormData] = useState({
    name: job?.name || '',
    telefon: job?.telefon || '',
    demontage: job?.demontage || false,
    montage: job?.montage || false,
    preis_inkl_mwst: job?.preis_inkl_mwst || '',
    umzugsdatum: job?.umzugsdatum ? new Date(job.umzugsdatum).toISOString().split('T')[0] : '',
    umzugstermin: job?.umzugstermin || '',
    auszugs_strasse: job?.auszugsadresse?.strasse_hausnummer || '',
    auszugs_plz: job?.auszugsadresse?.plz || '',
    auszugs_ort: job?.auszugsadresse?.ort || '',
    einzugs_strasse: job?.einzugsadresse?.strasse_hausnummer || '',
    einzugs_plz: job?.einzugsadresse?.plz || '',
    einzugs_ort: job?.einzugsadresse?.ort || '',
    umzugsgutliste: job?.umzugsgutliste || ''
  });

  // Update form when job changes
  useEffect(() => {
    if (job) {
      setFormData({
        name: job.name || '',
        telefon: job.telefon || '',
        demontage: job.demontage || false,
        montage: job.montage || false,
        preis_inkl_mwst: job.preis_inkl_mwst || '',
        umzugsdatum: job.umzugsdatum ? new Date(job.umzugsdatum).toISOString().split('T')[0] : '',
        umzugstermin: job.umzugstermin || '',
        auszugs_strasse: job.auszugsadresse?.strasse_hausnummer || '',
        auszugs_plz: job.auszugsadresse?.plz || '',
        auszugs_ort: job.auszugsadresse?.ort || '',
        einzugs_strasse: job.einzugsadresse?.strasse_hausnummer || '',
        einzugs_plz: job.einzugsadresse?.plz || '',
        einzugs_ort: job.einzugsadresse?.ort || '',
        umzugsgutliste: job.umzugsgutliste || ''
      });
    }
  }, [job]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const jobData = {
        name: formData.name,
        telefon: formData.telefon,
        demontage: formData.demontage,
        montage: formData.montage,
        preis_inkl_mwst: formData.preis_inkl_mwst ? parseFloat(formData.preis_inkl_mwst) : null,
        umzugsdatum: new Date(formData.umzugsdatum).toISOString(),
        umzugstermin: formData.umzugstermin,
        auszugsadresse: {
          strasse_hausnummer: formData.auszugs_strasse,
          plz: formData.auszugs_plz,
          ort: formData.auszugs_ort
        },
        einzugsadresse: {
          strasse_hausnummer: formData.einzugs_strasse,
          plz: formData.einzugs_plz,
          ort: formData.einzugs_ort
        },
        umzugsgutliste: formData.umzugsgutliste
      };
      
      await axios.put(`${API}/jobs/${job.id}`, jobData);
      toast.success('Auftrag erfolgreich aktualisiert');
      setIsOpen(false);
      onJobUpdated();
      
    } catch (error) {
      toast.error('Fehler beim Aktualisieren des Auftrags');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };

  if (!job) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent 
        className="max-w-3xl max-h-screen overflow-y-auto bg-white border border-gray-300" 
        style={{
          backgroundColor: '#ffffff',
          borderColor: '#d1d5db',
          opacity: 1,
          zIndex: 9999
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Edit className="h-5 w-5 mr-2" />
            Auftrag bearbeiten - {job.name}
          </DialogTitle>
          <DialogDescription>
            Aktualisieren Sie die Kundendaten für diesen Auftrag
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="z.B. Max Mustermann oder ****"
              />
            </div>
            
            <div>
              <Label htmlFor="telefon">Telefon</Label>
              <Input
                id="telefon"
                name="telefon"
                value={formData.telefon}
                onChange={handleChange}
                required
                placeholder="z.B. +49 30 12345678 oder ****"
              />
            </div>
            
            <div>
              <Label htmlFor="umzugsdatum">Umzugsdatum</Label>
              <Input
                id="umzugsdatum"
                name="umzugsdatum"
                type="date"
                value={formData.umzugsdatum}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="umzugstermin">Umzugstermin (Uhrzeit)</Label>
              <Input
                id="umzugstermin"
                name="umzugstermin"
                value={formData.umzugstermin}
                onChange={handleChange}
                placeholder="z.B. 09:00"
              />
            </div>

            <div>
              <Label htmlFor="preis_inkl_mwst">Preis (inkl. MwSt.)</Label>
              <Input
                id="preis_inkl_mwst"
                name="preis_inkl_mwst"
                type="number"
                step="0.01"
                value={formData.preis_inkl_mwst}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="flex space-x-4">
            <div className="flex items-center space-x-2">
              <input
                id="demontage"
                name="demontage"
                type="checkbox"
                checked={formData.demontage}
                onChange={handleChange}
              />
              <Label htmlFor="demontage">Demontage</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                id="montage"
                name="montage"
                type="checkbox"
                checked={formData.montage}
                onChange={handleChange}
              />
              <Label htmlFor="montage">Montage</Label>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Auszugsadresse</h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <Label htmlFor="auszugs_strasse">Straße & Hausnummer</Label>
                <Input
                  id="auszugs_strasse"
                  name="auszugs_strasse"
                  value={formData.auszugs_strasse}
                  onChange={handleChange}
                  required
                  placeholder="z.B. Musterstraße 123 oder ****"
                />
              </div>
              <div>
                <Label htmlFor="auszugs_plz">PLZ</Label>
                <Input
                  id="auszugs_plz"
                  name="auszugs_plz"
                  value={formData.auszugs_plz}
                  onChange={handleChange}
                  required
                  placeholder="z.B. 10115 oder ****"
                />
              </div>
              <div className="col-span-3">
                <Label htmlFor="auszugs_ort">Ort</Label>
                <Input
                  id="auszugs_ort"
                  name="auszugs_ort"
                  value={formData.auszugs_ort}
                  onChange={handleChange}
                  required
                  placeholder="z.B. Berlin oder ****"
                />
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Einzugsadresse</h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <Label htmlFor="einzugs_strasse">Straße & Hausnummer</Label>
                <Input
                  id="einzugs_strasse"
                  name="einzugs_strasse"
                  value={formData.einzugs_strasse}
                  onChange={handleChange}
                  required
                  placeholder="z.B. Zielstraße 456 oder ****"
                />
              </div>
              <div>
                <Label htmlFor="einzugs_plz">PLZ</Label>
                <Input
                  id="einzugs_plz"
                  name="einzugs_plz"
                  value={formData.einzugs_plz}
                  onChange={handleChange}
                  required
                  placeholder="z.B. 80331 oder ****"
                />
              </div>
              <div className="col-span-3">
                <Label htmlFor="einzugs_ort">Ort</Label>
                <Input
                  id="einzugs_ort"
                  name="einzugs_ort"
                  value={formData.einzugs_ort}
                  onChange={handleChange}
                  required
                  placeholder="z.B. München oder ****"
                />
              </div>
            </div>
          </div>
          
          <div>
            <Label htmlFor="umzugsgutliste">Umzugsgutliste</Label>
            <Textarea
              id="umzugsgutliste"
              name="umzugsgutliste"
              value={formData.umzugsgutliste}
              onChange={handleChange}
              rows={4}
              placeholder="Liste der zu transportierenden Gegenstände... oder ****"
            />
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white">
              <Edit className="h-4 w-4 mr-2" />
              Änderungen speichern
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Additional Components
function JobCard({ job, user, partners, onUpdate, section, onEditJob }) {
  const [showDetails, setShowDetails] = useState(false);

  const handleInterest = async () => {
    try {
      await axios.post(`${API}/jobs/${job.id}/interest`);
      toast.success('Interesse erfolgreich bekundet');
      onUpdate();
    } catch (error) {
      toast.error('Fehler beim Bekunden des Interesses');
    }
  };

  const handleApprove = async () => {
    try {
      await axios.post(`${API}/jobs/${job.id}/approve`);
      toast.success('Auftrag genehmigt');
      onUpdate();
    } catch (error) {
      toast.error('Fehler beim Genehmigen');
    }
  };

  const handleReject = async () => {
    try {
      await axios.post(`${API}/jobs/${job.id}/reject`);
      toast.success('Auftrag abgelehnt');
      onUpdate();
    } catch (error) {
      toast.error('Fehler beim Ablehnen');
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/jobs/${job.id}`);
      toast.success('Auftrag gelöscht');
      onUpdate();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  // Get partner name for display
  const getInterestedPartnerName = () => {
    const partner = partners.find(p => p.id === job.interested_partner_id);
    return partner ? partner.firmenname : 'Unbekannter Partner';
  };

  const getApprovedPartnerName = () => {
    const partner = partners.find(p => p.id === job.approved_partner_id);
    return partner ? partner.firmenname : 'Unbekannter Partner';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-xl font-semibold">{job.name}</h3>
              <Badge className={getStatusColor(job.status)}>
                {getStatusIcon(job.status)}
                <span className="ml-1">{getStatusText(job.status)}</span>
              </Badge>
              
              {/* Show interested partner for admin in "warten" section */}
              {user?.role === 'admin' && section === 'warten' && job.interested_partner_id && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  Interessent: {getInterestedPartnerName()}
                </Badge>
              )}

              {/* Show approved partner for admin in "gewonnen" section */}
              {user?.role === 'admin' && section === 'gewonnen' && job.approved_partner_id && (
                <Badge variant="outline" className="bg-green-50 text-green-700">
                  Zugewiesen an: {getApprovedPartnerName()}
                </Badge>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-2 text-gray-400" />
                {job.telefon}
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                {new Date(job.umzugsdatum).toLocaleDateString('de-DE')}
                {job.umzugstermin && ` um ${job.umzugstermin}`}
              </div>
              {job.preis_inkl_mwst && (
                <div className="flex items-center">
                  <span className="text-gray-400 mr-2">€</span>
                  {job.preis_inkl_mwst} (inkl. MwSt.)
                </div>
              )}
            </div>

            {showDetails && (
              <div className="border-t pt-4 mt-4 space-y-3">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Auszugsadresse:</h4>
                    <p className="text-sm text-gray-600">
                      {job.auszugsadresse.strasse_hausnummer}<br />
                      {job.auszugsadresse.plz} {job.auszugsadresse.ort}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Einzugsadresse:</h4>
                    <p className="text-sm text-gray-600">
                      {job.einzugsadresse.strasse_hausnummer}<br />
                      {job.einzugsadresse.plz} {job.einzugsadresse.ort}
                    </p>
                  </div>
                </div>
                
                <div className="flex space-x-4 text-sm">
                  {job.demontage && (
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      ✓ Demontage
                    </span>
                  )}
                  {job.montage && (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">
                      ✓ Montage
                    </span>
                  )}
                </div>
                
                {job.umzugsgutliste && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Umzugsgutliste:</h4>
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                      {job.umzugsgutliste}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex flex-col space-y-2 ml-4">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowDetails(!showDetails)}
              className="whitespace-nowrap"
            >
              <Eye className="h-4 w-4 mr-1" />
              {showDetails ? 'Weniger' : 'Details'}
            </Button>

            {/* Partner Actions based on section */}
            {user.role === 'partner' && section === 'offen' && job.status === 'offen' && (
              <Button 
                onClick={handleInterest} 
                size="sm"
                className="bg-primary hover:bg-primary/90 text-white"
              >
                <Heart className="h-4 w-4 mr-1" />
                Ich bin interessiert
              </Button>
            )}

            {/* Admin Actions based on section */}
            {user.role === 'admin' && (
              <div className="flex flex-col space-y-1">
                {section === 'warten' && job.status === 'unter_pruefung' && (
                  <>
                    <Button 
                      onClick={handleApprove} 
                      size="sm" 
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <ThumbsUp className="h-4 w-4 mr-1" />
                      Genehmigen
                    </Button>
                    <Button 
                      onClick={handleReject} 
                      variant="outline" 
                      size="sm"
                      className="border-red-300 text-red-700 hover:bg-red-50"
                    >
                      <ThumbsDown className="h-4 w-4 mr-1" />
                      Ablehnen
                    </Button>
                  </>
                )}

                {/* Edit button for approved jobs only */}
                {section === 'gewonnen' && job.status === 'genehmigt' && (
                  <Button 
                    onClick={() => onEditJob(job)} 
                    size="sm" 
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Bearbeiten
                  </Button>
                )}
                
                <Button 
                  onClick={handleDelete} 
                  variant="destructive" 
                  size="sm"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Löschen
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateJobDialog({ isOpen, setIsOpen, onJobCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    telefon: '',
    demontage: false,
    montage: false,
    preis_inkl_mwst: '',
    umzugsdatum: '',
    umzugstermin: '',
    auszugs_strasse: '',
    auszugs_plz: '',
    auszugs_ort: '',
    einzugs_strasse: '',
    einzugs_plz: '',
    einzugs_ort: '',
    umzugsgutliste: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const jobData = {
        name: formData.name,
        telefon: formData.telefon,
        demontage: formData.demontage,
        montage: formData.montage,
        preis_inkl_mwst: formData.preis_inkl_mwst ? parseFloat(formData.preis_inkl_mwst) : null,
        umzugsdatum: new Date(formData.umzugsdatum).toISOString(),
        umzugstermin: formData.umzugstermin,
        auszugsadresse: {
          strasse_hausnummer: formData.auszugs_strasse,
          plz: formData.auszugs_plz,
          ort: formData.auszugs_ort
        },
        einzugsadresse: {
          strasse_hausnummer: formData.einzugs_strasse,
          plz: formData.einzugs_plz,
          ort: formData.einzugs_ort
        },
        umzugsgutliste: formData.umzugsgutliste
      };
      
      await axios.post(`${API}/jobs`, jobData);
      toast.success('Auftrag erfolgreich erstellt');
      setIsOpen(false);
      onJobCreated();
      
      // Reset form
      setFormData({
        name: '',
        telefon: '',
        demontage: false,
        montage: false,
        preis_inkl_mwst: '',
        umzugsdatum: '',
        umzugstermin: '',
        auszugs_strasse: '',
        auszugs_plz: '',
        auszugs_ort: '',
        einzugs_strasse: '',
        einzugs_plz: '',
        einzugs_ort: '',
        umzugsgutliste: ''
      });
    } catch (error) {
      toast.error('Fehler beim Erstellen des Auftrags');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Neuer Auftrag
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="max-w-3xl max-h-screen overflow-y-auto bg-white border border-gray-300" 
        style={{
          backgroundColor: '#ffffff',
          borderColor: '#d1d5db',
          opacity: 1,
          zIndex: 9999
        }}
      >
        <DialogHeader>
          <DialogTitle>Neuen Auftrag erstellen</DialogTitle>
          <DialogDescription>
            Bitte geben Sie alle Informationen für den neuen Umzugsauftrag ein
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="telefon">Telefon</Label>
              <Input
                id="telefon"
                name="telefon"
                value={formData.telefon}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="umzugsdatum">Umzugsdatum</Label>
              <Input
                id="umzugsdatum"
                name="umzugsdatum"
                type="date"
                value={formData.umzugsdatum}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="umzugstermin">Umzugstermin (Uhrzeit)</Label>
              <Input
                id="umzugstermin"
                name="umzugstermin"
                value={formData.umzugstermin}
                onChange={handleChange}
                placeholder="z.B. 09:00"
              />
            </div>

            <div>
              <Label htmlFor="preis_inkl_mwst">Preis (inkl. MwSt.)</Label>
              <Input
                id="preis_inkl_mwst"
                name="preis_inkl_mwst"
                type="number"
                step="0.01"
                value={formData.preis_inkl_mwst}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="flex space-x-4">
            <div className="flex items-center space-x-2">
              <input
                id="demontage"
                name="demontage"
                type="checkbox"
                checked={formData.demontage}
                onChange={handleChange}
              />
              <Label htmlFor="demontage">Demontage</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                id="montage"
                name="montage"
                type="checkbox"
                checked={formData.montage}
                onChange={handleChange}
              />
              <Label htmlFor="montage">Montage</Label>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Auszugsadresse</h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <Label htmlFor="auszugs_strasse">Straße & Hausnummer</Label>
                <Input
                  id="auszugs_strasse"
                  name="auszugs_strasse"
                  value={formData.auszugs_strasse}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="auszugs_plz">PLZ</Label>
                <Input
                  id="auszugs_plz"
                  name="auszugs_plz"
                  value={formData.auszugs_plz}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-span-3">
                <Label htmlFor="auszugs_ort">Ort</Label>
                <Input
                  id="auszugs_ort"
                  name="auszugs_ort"
                  value={formData.auszugs_ort}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Einzugsadresse</h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <Label htmlFor="einzugs_strasse">Straße & Hausnummer</Label>
                <Input
                  id="einzugs_strasse"
                  name="einzugs_strasse"
                  value={formData.einzugs_strasse}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="einzugs_plz">PLZ</Label>
                <Input
                  id="einzugs_plz"
                  name="einzugs_plz"
                  value={formData.einzugs_plz}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-span-3">
                <Label htmlFor="einzugs_ort">Ort</Label>
                <Input
                  id="einzugs_ort"
                  name="einzugs_ort"
                  value={formData.einzugs_ort}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
          
          <div>
            <Label htmlFor="umzugsgutliste">Umzugsgutliste</Label>
            <Textarea
              id="umzugsgutliste"
              name="umzugsgutliste"
              value={formData.umzugsgutliste}
              onChange={handleChange}
              rows={4}
              placeholder="Liste der zu transportierenden Gegenstände..."
            />
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit">
              Auftrag erstellen
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CreatePartnerDialog({ isOpen, setIsOpen, onPartnerCreated }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firmenname: '',
    handelsregister_nr: '',
    strasse_hausnummer: '',
    ort: '',
    plz: '',
    mwst_nr: '',
    steuernummer: '',
    iban: '',
    bic: '',
    bank: '',
    inhaber: '',
    telefon: '',
    gespraechspartner: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/partners`, formData);
      toast.success('Partner erfolgreich erstellt');
      setIsOpen(false);
      onPartnerCreated();
      
      // Reset form
      setFormData({
        email: '',
        password: '',
        firmenname: '',
        handelsregister_nr: '',
        strasse_hausnummer: '',
        ort: '',
        plz: '',
        mwst_nr: '',
        steuernummer: '',
        iban: '',
        bic: '',
        bank: '',
        inhaber: '',
        telefon: '',
        gespraechspartner: ''
      });
    } catch (error) {
      toast.error('Fehler beim Erstellen des Partners');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Partner hinzufügen
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="max-w-2xl max-h-screen overflow-y-auto bg-white border border-gray-300" 
        style={{
          backgroundColor: '#ffffff',
          borderColor: '#d1d5db',
          opacity: 1,
          zIndex: 9999
        }}
      >
        <DialogHeader>
          <DialogTitle>Neuen Partner hinzufügen</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firmenname">Firmenname *</Label>
              <Input
                id="firmenname"
                name="firmenname"
                value={formData.firmenname}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="email">E-Mail *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="password">Neues Passwort *</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="telefon">Telefon *</Label>
              <Input
                id="telefon"
                name="telefon"
                value={formData.telefon}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="handelsregister_nr">Handelsregister Nr.</Label>
              <Input
                id="handelsregister_nr"
                name="handelsregister_nr"
                value={formData.handelsregister_nr}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label htmlFor="gespraechspartner">Gesprächspartner</Label>
              <Input
                id="gespraechspartner"
                name="gespraechspartner"
                value={formData.gespraechspartner}
                onChange={handleChange}
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="strasse_hausnummer">Straße & Hausnummer *</Label>
              <Input
                id="strasse_hausnummer"
                name="strasse_hausnummer"
                value={formData.strasse_hausnummer}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="plz">PLZ *</Label>
              <Input
                id="plz"
                name="plz"
                value={formData.plz}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="ort">Ort *</Label>
              <Input
                id="ort"
                name="ort"
                value={formData.ort}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="mwst_nr">MwSt Nr.</Label>
              <Input
                id="mwst_nr"
                name="mwst_nr"
                value={formData.mwst_nr}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label htmlFor="steuernummer">Steuernummer</Label>
              <Input
                id="steuernummer"
                name="steuernummer"
                value={formData.steuernummer}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label htmlFor="iban">IBAN</Label>
              <Input
                id="iban"
                name="iban"
                value={formData.iban}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label htmlFor="bic">BIC</Label>
              <Input
                id="bic"
                name="bic"
                value={formData.bic}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label htmlFor="bank">Bank</Label>
              <Input
                id="bank"
                name="bank"
                value={formData.bank}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label htmlFor="inhaber">Inhaber</Label>
              <Input
                id="inhaber"
                name="inhaber"
                value={formData.inhaber}
                onChange={handleChange}
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit">
              Partner erstellen
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PartnerCard({ partner, onUpdate }) {
  const [showDetails, setShowDetails] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm('Sind Sie sicher, dass Sie diesen Partner löschen möchten?')) {
      return;
    }

    try {
      await axios.delete(`${API}/partners/${partner.id}`);
      toast.success('Partner gelöscht');
      onUpdate();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {/* Header Information */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Building className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h4 className="text-xl font-semibold text-gray-900">{partner.firmenname}</h4>
                <p className="text-sm text-gray-600 flex items-center">
                  <Mail className="h-4 w-4 mr-1" />
                  {partner.email}
                </p>
                <Badge variant={partner.is_active ? "success" : "secondary"} className="mt-1">
                  {partner.is_active ? 'Aktiv' : 'Inaktiv'}
                </Badge>
              </div>
            </div>

            {/* Basic Info Always Visible */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
              {partner.telefon && (
                <div className="flex items-center">
                  <Phone className="h-4 w-4 mr-2 text-gray-400" />
                  <span className="font-medium mr-2">Telefon:</span>
                  {partner.telefon}
                </div>
              )}
              {partner.strasse_hausnummer && (
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                  <span className="font-medium mr-2">Adresse:</span>
                  {partner.strasse_hausnummer}
                </div>
              )}
              {(partner.plz || partner.ort) && (
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                  <span className="font-medium mr-2">Ort:</span>
                  {partner.plz} {partner.ort}
                </div>
              )}
              {partner.gespraechspartner && (
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-2 text-gray-400" />
                  <span className="font-medium mr-2">Ansprechpartner:</span>
                  {partner.gespraechspartner}
                </div>
              )}
            </div>

            {/* Detailed Information - Expandable */}
            {showDetails && (
              <div className="border-t pt-4 mt-4">
                <h5 className="font-semibold text-gray-800 mb-3">Vollständige Firmeninformationen</h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Business Information */}
                  <div className="space-y-3">
                    <h6 className="font-medium text-gray-700 text-sm uppercase tracking-wide border-b pb-1">
                      Geschäftsdaten
                    </h6>
                    
                    {partner.handelsregister_nr && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Handelsregister Nr.
                        </label>
                        <p className="text-sm text-gray-800 font-medium">{partner.handelsregister_nr}</p>
                      </div>
                    )}
                    
                    {partner.mwst_nr && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          MwSt. Nr.
                        </label>
                        <p className="text-sm text-gray-800 font-medium">{partner.mwst_nr}</p>
                      </div>
                    )}
                    
                    {partner.steuernummer && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Steuernummer
                        </label>
                        <p className="text-sm text-gray-800 font-medium">{partner.steuernummer}</p>
                      </div>
                    )}
                  </div>

                  {/* Banking Information */}
                  <div className="space-y-3">
                    <h6 className="font-medium text-gray-700 text-sm uppercase tracking-wide border-b pb-1">
                      Bankdaten
                    </h6>
                    
                    {partner.iban && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          IBAN
                        </label>
                        <p className="text-sm text-gray-800 font-mono">{partner.iban}</p>
                      </div>
                    )}
                    
                    {partner.bic && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          BIC
                        </label>
                        <p className="text-sm text-gray-800 font-mono">{partner.bic}</p>
                      </div>
                    )}
                    
                    {partner.bank && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Bank
                        </label>
                        <p className="text-sm text-gray-800 font-medium">{partner.bank}</p>
                      </div>
                    )}
                    
                    {partner.inhaber && (
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Kontoinhaber
                        </label>
                        <p className="text-sm text-gray-800 font-medium">{partner.inhaber}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Complete Address */}
                {(partner.strasse_hausnummer || partner.plz || partner.ort) && (
                  <div className="mt-6">
                    <h6 className="font-medium text-gray-700 text-sm uppercase tracking-wide border-b pb-1 mb-3">
                      Vollständige Adresse
                    </h6>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-800 leading-relaxed">
                        <strong>{partner.firmenname}</strong><br />
                        {partner.strasse_hausnummer && (
                          <>
                            {partner.strasse_hausnummer}<br />
                          </>
                        )}
                        {(partner.plz || partner.ort) && (
                          <>
                            {partner.plz} {partner.ort}<br />
                          </>
                        )}
                        Deutschland
                      </p>
                    </div>
                  </div>
                )}

                {/* Registration Date */}
                <div className="mt-4 pt-4 border-t">
                  <div className="text-xs text-gray-500">
                    <Calendar className="h-3 w-3 inline mr-1" />
                    Registriert am: {new Date(partner.created_at).toLocaleDateString('de-DE', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-col space-y-2 ml-4">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowDetails(!showDetails)}
              className="whitespace-nowrap"
            >
              <Eye className="h-4 w-4 mr-1" />
              {showDetails ? 'Weniger' : 'Alle Details'}
            </Button>
            
            <Button 
              onClick={handleDelete} 
              variant="destructive" 
              size="sm"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Löschen
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateRechnungDialog({ isOpen, setIsOpen, partners, onRechnungCreated }) {
  const [formData, setFormData] = useState({
    datum: '',
    rechnung_nr: '',
    betrag: '',
    partner_id: ''
  });
  const [pdfFile, setPdfFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Create rechnung first
      const rechnungData = {
        datum: formData.datum,
        rechnung_nr: formData.rechnung_nr,
        betrag: parseFloat(formData.betrag),
        partner_id: formData.partner_id
      };
      
      const response = await axios.post(`${API}/rechnungen`, rechnungData);
      const rechnungId = response.data.id;
      
      // Upload PDF if provided
      if (pdfFile) {
        const formDataPdf = new FormData();
        formDataPdf.append('file', pdfFile);
        
        await axios.post(`${API}/rechnungen/${rechnungId}/upload-pdf`, formDataPdf, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      }
      
      toast.success('Rechnung erfolgreich erstellt');
      setIsOpen(false);
      onRechnungCreated();
      
      // Reset form
      setFormData({
        datum: '',
        rechnung_nr: '',
        betrag: '',
        partner_id: ''
      });
      setPdfFile(null);
    } catch (error) {
      toast.error('Fehler beim Erstellen der Rechnung');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    } else {
      toast.error('Bitte wählen Sie eine PDF-Datei aus');
      e.target.value = '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Neue Rechnung
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="max-w-md bg-white border border-gray-300 dialog-content" 
        style={{
          backgroundColor: '#ffffff',
          borderColor: '#d1d5db',
          opacity: 1,
          zIndex: 9999,
          position: 'fixed'
        }}
      >
        <DialogHeader>
          <DialogTitle>Neue Rechnung erstellen</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="partner_id">Partner</Label>
            <select
              id="partner_id"
              name="partner_id"
              value={formData.partner_id}
              onChange={(e) => setFormData({...formData, partner_id: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">Partner auswählen</option>
              {partners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.firmenname}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="datum">Datum</Label>
            <Input
              id="datum"
              name="datum"
              type="date"
              value={formData.datum}
              onChange={handleChange}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="rechnung_nr">Rechnung Nr.</Label>
            <Input
              id="rechnung_nr"
              name="rechnung_nr"
              value={formData.rechnung_nr}
              onChange={handleChange}
              placeholder="z.B. R-2025-001"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="betrag">Betrag (€)</Label>
            <Input
              id="betrag"
              name="betrag"
              type="number"
              step="0.01"
              value={formData.betrag}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="pdf_file">PDF-Datei (optional)</Label>
            <Input
              id="pdf_file"
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="cursor-pointer"
            />
            {pdfFile && (
              <p className="text-sm text-green-600 mt-1">
                Datei ausgewählt: {pdfFile.name}
              </p>
            )}
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit">
              Rechnung erstellen
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RechnungCard({ rechnung, user, partners, onUpdate }) {
  const [isUploading, setIsUploading] = useState(false);

  const getPartnerName = () => {
    const partner = partners.find(p => p.id === rechnung.partner_id);
    return partner ? partner.firmenname : 'Unbekannter Partner';
  };

  const handleDelete = async () => {
    if (!window.confirm('Sind Sie sicher, dass Sie diese Rechnung löschen möchten?')) {
      return;
    }

    try {
      await axios.delete(`${API}/rechnungen/${rechnung.id}`);
      toast.success('Rechnung gelöscht');
      onUpdate();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handleDownload = async () => {
    try {
      const response = await axios.get(`${API}/rechnungen/${rechnung.id}/download`, {
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', rechnung.pdf_filename || `rechnung_${rechnung.rechnung_nr}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error('Fehler beim Herunterladen der PDF');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Bitte wählen Sie eine PDF-Datei aus');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      await axios.post(`${API}/rechnungen/${rechnung.id}/upload-pdf`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.success('PDF erfolgreich hochgeladen');
      onUpdate();
    } catch (error) {
      toast.error('Fehler beim Hochladen der PDF');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-xl font-semibold">Rechnung {rechnung.rechnung_nr}</h3>
              {user?.role === 'admin' && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  {getPartnerName()}
                </Badge>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                {new Date(rechnung.datum).toLocaleDateString('de-DE')}
              </div>
              <div className="flex items-center">
                <Euro className="h-4 w-4 mr-2 text-gray-400" />
                {rechnung.betrag.toFixed(2)} €
              </div>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2 text-gray-400" />
                {rechnung.pdf_filename ? 'PDF vorhanden' : 'Keine PDF'}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col space-y-2 ml-4">
            {/* PDF Actions */}
            {rechnung.pdf_filename ? (
              <Button 
                onClick={handleDownload} 
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Download className="h-4 w-4 mr-1" />
                PDF herunterladen
              </Button>
            ) : user?.role === 'admin' && (
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Button 
                  size="sm" 
                  disabled={isUploading}
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  <Upload className="h-4 w-4 mr-1" />
                  {isUploading ? 'Uploading...' : 'PDF hochladen'}
                </Button>
              </div>
            )}

            {/* Admin Actions */}
            {user?.role === 'admin' && (
              <Button 
                onClick={handleDelete} 
                variant="destructive" 
                size="sm"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Löschen
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Password Change Form Component
function PasswordChangeForm() {
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate passwords match
    if (formData.new_password !== formData.confirm_password) {
      toast.error('Neue Passwörter stimmen nicht überein');
      return;
    }

    // Validate password strength
    if (formData.new_password.length < 6) {
      toast.error('Das neue Passwort muss mindestens 6 Zeichen lang sein');
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${API}/auth/change-password`, {
        current_password: formData.current_password,
        new_password: formData.new_password
      });
      
      toast.success('Passwort erfolgreich geändert');
      
      // Reset form
      setFormData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('Aktuelles Passwort ist falsch');
      } else {
        toast.error('Fehler beim Ändern des Passworts');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="current_password">Aktuelles Passwort</Label>
        <Input
          id="current_password"
          name="current_password"
          type="password"
          value={formData.current_password}
          onChange={handleChange}
          required
          className="form-input"
        />
      </div>

      <div>
        <Label htmlFor="new_password">Neues Passwort</Label>
        <Input
          id="new_password"
          name="new_password"
          type="password"
          value={formData.new_password}
          onChange={handleChange}
          required
          minLength={6}
          className="form-input"
        />
        <p className="text-xs text-gray-500 mt-1">Mindestens 6 Zeichen</p>
      </div>

      <div>
        <Label htmlFor="confirm_password">Neues Passwort bestätigen</Label>
        <Input
          id="confirm_password"
          name="confirm_password"
          type="password"
          value={formData.confirm_password}
          onChange={handleChange}
          required
          className="form-input"
        />
      </div>

      <Button 
        type="submit" 
        disabled={isLoading}
        className="btn-professional"
      >
        {isLoading ? (
          <>
            <Clock className="h-4 w-4 mr-2 animate-spin" />
            Wird geändert...
          </>
        ) : (
          <>
            <Lock className="h-4 w-4 mr-2" />
            Passwort ändern
          </>
        )}
      </Button>
    </form>
  );
}

function SendMessageDialog({ isOpen, setIsOpen, partners, adminUsers, user, onMessageSent }) {
  const [formData, setFormData] = useState({
    recipient_id: '',
    betreff: '',
    inhalt: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/messages`, formData);
      toast.success('Nachricht erfolgreich gesendet');
      setIsOpen(false);
      onMessageSent();
      
      // Reset form
      setFormData({
        recipient_id: '',
        betreff: '',
        inhalt: ''
      });
    } catch (error) {
      toast.error('Fehler beim Senden der Nachricht');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Get recipients based on user role
  const getRecipients = () => {
    if (user?.role === 'admin') {
      return partners || [];
    } else {
      // Partners always send messages to admin users (filter out test admins)
      return (adminUsers || []).filter(admin => 
        !admin.email.includes('test') && 
        !admin.full_name?.toLowerCase().includes('test')
      );
    }
  };

  const getRecipientDisplayName = (recipient) => {
    return recipient.firmenname || recipient.full_name || recipient.email;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Neue Nachricht
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="bg-white border border-gray-300" 
        style={{
          backgroundColor: '#ffffff',
          borderColor: '#d1d5db',
          opacity: 1,
          zIndex: 9999
        }}
      >
        <DialogHeader>
          <DialogTitle>Nachricht senden</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="recipient_id">Empfänger</Label>
            <select
              id="recipient_id"
              name="recipient_id"
              value={formData.recipient_id}
              onChange={(e) => setFormData({...formData, recipient_id: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">Empfänger auswählen</option>
              {getRecipients().map((recipient) => (
                <option key={recipient.id} value={recipient.id}>
                  {getRecipientDisplayName(recipient)}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <Label htmlFor="betreff">Betreff</Label>
            <Input
              id="betreff"
              name="betreff"
              value={formData.betreff}
              onChange={handleChange}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="inhalt">Nachricht</Label>
            <Textarea
              id="inhalt"
              name="inhalt"
              value={formData.inhalt}
              onChange={handleChange}
              rows={4}
              required
            />
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit">
              Senden
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MessageCard({ message, currentUser }) {
  const isReceived = message.recipient_id === currentUser.id;
  
  return (
    <Card className={isReceived ? 'border-l-4 border-l-primary' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h4 className="font-medium">{message.betreff}</h4>
              {!message.gelesen && isReceived && (
                <Badge variant="secondary">Neu</Badge>
              )}
            </div>
            <p className="text-gray-600 mb-2">{message.inhalt}</p>
            <div className="text-xs text-gray-500">
              {new Date(message.created_at).toLocaleString('de-DE')}
            </div>
          </div>
          <div className="flex items-center">
            <MessageCircle className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              user ? <Navigate to="/dashboard" replace /> : <LoginPage />
            }
          />
          <Route
            path="/dashboard"
            element={
              user ? <Dashboard /> : <Navigate to="/" replace />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

function AppWrapper() {
  return (
    <AuthProvider>
      <App />
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}

export default AppWrapper;