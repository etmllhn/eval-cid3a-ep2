import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import { ProtectedRoute, AdminRoute } from '../components/ProtectedRoute'
import { AuthContext } from '../contexts/AuthContextValues'

// Helper to render with router at specific path
const renderWithRouter = (ui, { user = null, initialRoute = '/' } = {}) => {
    return render(
        <AuthContext.Provider value={{ user }}>
            <MemoryRouter initialEntries={[initialRoute]}>
                {ui}
            </MemoryRouter>
        </AuthContext.Provider>
    )
}

describe('ProtectedRoute', () => {
    it('redirects unauthenticated users to login', () => {
        renderWithRouter(
            <Routes>
                <Route path="/" element={
                    <ProtectedRoute>
                        <div>Protected Content</div>
                    </ProtectedRoute>
                } />
                <Route path="/login" element={<div>Login Page</div>} />
            </Routes>,
            { user: null }
        )
        
        expect(screen.getByText('Login Page')).toBeInTheDocument()
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('renders children for authenticated users', () => {
        renderWithRouter(
            <Routes>
                <Route path="/" element={
                    <ProtectedRoute>
                        <div>Protected Content</div>
                    </ProtectedRoute>
                } />
            </Routes>,
            { user: { username: 'testuser', is_admin: false } }
        )
        
        expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })
})

describe('AdminRoute', () => {
    it('redirects unauthenticated users to login', () => {
        renderWithRouter(
            <Routes>
                <Route path="/" element={
                    <AdminRoute>
                        <div>Admin Content</div>
                    </AdminRoute>
                } />
                <Route path="/login" element={<div>Login Page</div>} />
            </Routes>,
            { user: null }
        )
        
        expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('redirects non-admin users to home', () => {
        renderWithRouter(
            <Routes>
                <Route path="/admin" element={
                    <AdminRoute>
                        <div>Admin Content</div>
                    </AdminRoute>
                } />
                <Route path="/" element={<div>Home Page</div>} />
            </Routes>,
            { user: { username: 'user', is_admin: false }, initialRoute: '/admin' }
        )
        
        expect(screen.getByText('Home Page')).toBeInTheDocument()
        expect(screen.queryByText('Admin Content')).not.toBeInTheDocument()
    })

    it('renders children for admin users', () => {
        renderWithRouter(
            <Routes>
                <Route path="/" element={
                    <AdminRoute>
                        <div>Admin Content</div>
                    </AdminRoute>
                } />
            </Routes>,
            { user: { username: 'admin', is_admin: true } }
        )
        
        expect(screen.getByText('Admin Content')).toBeInTheDocument()
    })
})
