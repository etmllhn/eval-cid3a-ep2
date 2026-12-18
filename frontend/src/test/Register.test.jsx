import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Register from '../pages/Register'
import { AuthContext } from '../contexts/AuthContextValues'

// Mock wrapper with auth context
const renderWithProviders = (ui, { register = vi.fn() } = {}) => {
    return render(
        <AuthContext.Provider value={{ register, api: {} }}>
            <BrowserRouter>
                {ui}
            </BrowserRouter>
        </AuthContext.Provider>
    )
}

describe('Register', () => {
    it('renders registration form with email and password fields', () => {
        renderWithProviders(<Register />)
        
        expect(screen.getByPlaceholderText('Email')).toBeInTheDocument()
        expect(screen.getByPlaceholderText('Password')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument()
    })

    it('has a link to login page', () => {
        renderWithProviders(<Register />)
        
        expect(screen.getByRole('link', { name: /login/i })).toHaveAttribute('href', '/login')
    })

    it('calls register function on form submit', async () => {
        const mockRegister = vi.fn().mockResolvedValue({})
        renderWithProviders(<Register />, { register: mockRegister })
        
        const user = userEvent.setup()
        await user.type(screen.getByPlaceholderText('Email'), 'newuser@example.com')
        await user.type(screen.getByPlaceholderText('Password'), 'password123')
        await user.click(screen.getByRole('button', { name: /register/i }))
        
        expect(mockRegister).toHaveBeenCalledWith('newuser@example.com', 'password123')
    })

    it('displays error message on registration failure', async () => {
        const mockRegister = vi.fn().mockRejectedValue({
            response: { data: { error: 'Email already exists' } }
        })
        renderWithProviders(<Register />, { register: mockRegister })
        
        const user = userEvent.setup()
        await user.type(screen.getByPlaceholderText('Email'), 'existing@example.com')
        await user.type(screen.getByPlaceholderText('Password'), 'password123')
        await user.click(screen.getByRole('button', { name: /register/i }))
        
        expect(await screen.findByText('Email already exists')).toBeInTheDocument()
    })
})
