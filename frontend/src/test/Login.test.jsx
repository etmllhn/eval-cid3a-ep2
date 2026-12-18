import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Login from '../pages/Login'
import { AuthContext } from '../contexts/AuthContextValues'

// Mock wrapper with auth context
const renderWithProviders = (ui, { user = null, login = vi.fn() } = {}) => {
    return render(
        <AuthContext.Provider value={{ user, login, api: {} }}>
            <BrowserRouter>
                {ui}
            </BrowserRouter>
        </AuthContext.Provider>
    )
}

describe('Login', () => {
    it('renders login form with email and password fields', () => {
        renderWithProviders(<Login />)
        
        expect(screen.getByPlaceholderText('Email')).toBeInTheDocument()
        expect(screen.getByPlaceholderText('Password')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
    })

    it('has a link to register page', () => {
        renderWithProviders(<Login />)
        
        expect(screen.getByRole('link', { name: /register/i })).toHaveAttribute('href', '/register')
    })

    it('calls login function on form submit', async () => {
        const mockLogin = vi.fn().mockResolvedValue({})
        renderWithProviders(<Login />, { login: mockLogin })
        
        const user = userEvent.setup()
        await user.type(screen.getByPlaceholderText('Email'), 'test@example.com')
        await user.type(screen.getByPlaceholderText('Password'), 'password123')
        await user.click(screen.getByRole('button', { name: /login/i }))
        
        expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123')
    })

    it('displays error message on login failure', async () => {
        const mockLogin = vi.fn().mockRejectedValue({
            response: { data: { error: 'Invalid credentials' } }
        })
        renderWithProviders(<Login />, { login: mockLogin })
        
        const user = userEvent.setup()
        await user.type(screen.getByPlaceholderText('Email'), 'test@example.com')
        await user.type(screen.getByPlaceholderText('Password'), 'wrongpassword')
        await user.click(screen.getByRole('button', { name: /login/i }))
        
        expect(await screen.findByText('Invalid credentials')).toBeInTheDocument()
    })
})
