import { BrowserRouter as Router, Routes, Route, Link, useParams } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContextValues';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PostDetail from './pages/PostDetail';
import AdminDashboard from './pages/AdminDashboard';
import PostEditor from './pages/PostEditor';

// Wrapper to provide unique key based on post id, forcing remount on navigation
function PostEditorWrapper() {
    const { id } = useParams();
    return <PostEditor key={id} />;
}

function Navigation() {
    const { user, logout } = useAuth();
    return (
        <header className="bg-white py-4 shadow-sm mb-8">
            <div className="max-w-4xl mx-auto px-8">
                <nav className="flex justify-between items-center">
                    <div>
                        <Link to="/" className="text-2xl font-bold text-slate-900 no-underline hover:text-blue-600 transition-colors">MyBlog</Link>
                    </div>
                    <div className="flex items-center gap-4">
                        {user ? (
                            <>
                                <Link to="/admin/new" className="nav-link">Create Post</Link>
                                {user.is_admin && <Link to="/admin" className="nav-link">Admin</Link>}
                                <span className="text-slate-600">Hello, {user.username}</span>
                                <button onClick={logout} className="btn">Logout</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="nav-link">Login</Link>
                                <Link to="/register" className="btn">Register</Link>
                            </>
                        )}
                    </div>
                </nav>
            </div>
        </header>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="min-h-screen flex flex-col">
                    <Navigation />
                    <main className="flex-1">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/posts/:id" element={<PostDetail />} />
                            <Route path="/admin" element={
                                <AdminRoute>
                                    <AdminDashboard />
                                </AdminRoute>
                            } />
                            <Route path="/admin/new" element={
                                <ProtectedRoute>
                                    <PostEditor key="new" />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/edit/:id" element={
                                <ProtectedRoute>
                                    <PostEditorWrapper />
                                </ProtectedRoute>
                            } />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </Router>
        </AuthProvider>
    );
}
