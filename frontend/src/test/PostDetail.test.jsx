import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import PostDetail from '../pages/PostDetail'
import { AuthContext } from '../contexts/AuthContextValues'

// Create mock API
const createMockApi = (post) => ({
    get: vi.fn().mockImplementation((url) => {
        if (url.startsWith('/posts/')) {
            return Promise.resolve({ data: post })
        }
        return Promise.resolve({ data: null })
    }),
    post: vi.fn().mockResolvedValue({ data: {} })
})

// Mock wrapper with auth context and router
const renderWithProviders = (postId, { user = null, post = {} } = {}) => {
    const api = createMockApi(post)
    return render(
        <AuthContext.Provider value={{ user, api }}>
            <MemoryRouter initialEntries={[`/post/${postId}`]}>
                <Routes>
                    <Route path="/post/:id" element={<PostDetail />} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    )
}

describe('PostDetail', () => {
    it('renders post title and author', async () => {
        const post = {
            id: 1,
            title: 'Test Post Title',
            content: 'Test content',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            comments: []
        }
        renderWithProviders('1', { post })
        
        expect(await screen.findByText('Test Post Title')).toBeInTheDocument()
        expect(screen.getByText(/testuser/)).toBeInTheDocument()
    })

    it('renders HTML content with post-content class', async () => {
        const post = {
            id: 1,
            title: 'Rich Content Post',
            content: '<p><strong>Bold</strong> and <em>italic</em></p><ul><li>List item</li></ul>',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            comments: []
        }
        renderWithProviders('1', { post })
        
        await screen.findByText('Rich Content Post')
        
        // Find the content container with post-content class
        const contentDiv = document.querySelector('.post-content')
        expect(contentDiv).toBeInTheDocument()
        
        // Verify HTML is rendered (not escaped)
        expect(contentDiv.innerHTML).toContain('<strong>Bold</strong>')
        expect(contentDiv.innerHTML).toContain('<em>italic</em>')
        expect(contentDiv.innerHTML).toContain('<li>List item</li>')
    })

    it('displays post image when present', async () => {
        const post = {
            id: 1,
            title: 'Post With Image',
            content: 'Content here',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            image_filename: 'test-image.png',
            comments: []
        }
        renderWithProviders('1', { post })
        
        await screen.findByText('Post With Image')
        
        const image = screen.getByAltText('Post With Image')
        expect(image).toBeInTheDocument()
        expect(image.src).toContain('test-image.png')
    })

    it('does not show image when not present', async () => {
        const post = {
            id: 1,
            title: 'Post Without Image',
            content: 'Content here',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            image_filename: null,
            comments: []
        }
        renderWithProviders('1', { post })
        
        await screen.findByText('Post Without Image')
        expect(screen.queryByRole('img')).not.toBeInTheDocument()
    })

    it('displays comments section', async () => {
        const post = {
            id: 1,
            title: 'Post with Comments',
            content: 'Content',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            comments: [
                { id: 1, content: 'Great post!', author: 'commenter1', created_at: '2024-01-16T10:00:00' },
                { id: 2, content: 'Thanks for sharing', author: 'commenter2', created_at: '2024-01-17T10:00:00' }
            ]
        }
        renderWithProviders('1', { post })
        
        await screen.findByText('Post with Comments')
        
        expect(screen.getByText('Great post!')).toBeInTheDocument()
        expect(screen.getByText('Thanks for sharing')).toBeInTheDocument()
        expect(screen.getByText(/commenter1/)).toBeInTheDocument()
        expect(screen.getByText(/commenter2/)).toBeInTheDocument()
    })

    it('shows "No comments yet" when empty', async () => {
        const post = {
            id: 1,
            title: 'Post without Comments',
            content: 'Content',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            comments: []
        }
        renderWithProviders('1', { post })
        
        await screen.findByText('Post without Comments')
        expect(screen.getByText(/no comments yet/i)).toBeInTheDocument()
    })

    it('shows comment form for logged in users', async () => {
        const post = {
            id: 1,
            title: 'Test Post',
            content: 'Content',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            comments: []
        }
        renderWithProviders('1', { 
            user: { username: 'loggeduser' }, 
            post 
        })
        
        await screen.findByText('Test Post')
        expect(screen.getByPlaceholderText(/add a comment/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /post comment/i })).toBeInTheDocument()
    })

    it('shows login message for guests', async () => {
        const post = {
            id: 1,
            title: 'Test Post',
            content: 'Content',
            author: 'testuser',
            created_at: '2024-01-15T10:00:00',
            comments: []
        }
        renderWithProviders('1', { user: null, post })
        
        await screen.findByText('Test Post')
        expect(screen.getByText(/please login to comment/i)).toBeInTheDocument()
    })
})
