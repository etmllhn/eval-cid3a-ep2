import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Home from '../pages/Home'
import { AuthContext } from '../contexts/AuthContextValues'

// Create mock API that handles both /posts and /tags endpoints
const createMockApi = (posts = [], tags = []) => ({
    get: vi.fn().mockImplementation((url) => {
        if (url === '/tags') {
            return Promise.resolve({ data: tags })
        }
        if (url.startsWith('/posts')) {
            return Promise.resolve({ data: posts })
        }
        return Promise.resolve({ data: [] })
    })
})

// Mock wrapper with auth context
const renderWithProviders = (ui, { user = null, posts = [], tags = [] } = {}) => {
    const api = createMockApi(posts, tags)
    return render(
        <AuthContext.Provider value={{ user, api }}>
            <BrowserRouter>
                {ui}
            </BrowserRouter>
        </AuthContext.Provider>
    )
}

describe('Home', () => {
    it('renders the page title', async () => {
        renderWithProviders(<Home />)
        
        expect(await screen.findByRole('heading', { name: /recent posts/i })).toBeInTheDocument()
    })

    it('shows "No posts" message when there are no posts', async () => {
        renderWithProviders(<Home />, { posts: [] })
        
        expect(await screen.findByText(/no posts yet/i)).toBeInTheDocument()
    })

    it('displays posts when they exist', async () => {
        const posts = [
            { id: 1, title: 'Test Post', content: 'Test content here', author: 'testuser', created_at: '2024-01-01T00:00:00', tags: ['python', 'flask'] }
        ]
        renderWithProviders(<Home />, { posts })
        
        expect(await screen.findByText('Test Post')).toBeInTheDocument()
        expect(screen.getByText(/testuser/)).toBeInTheDocument()
    })

    it('shows edit button for post author', async () => {
        const posts = [
            { id: 1, title: 'My Post', content: 'Content', author: 'testuser', created_at: '2024-01-01T00:00:00', tags: [] }
        ]
        renderWithProviders(<Home />, { 
            user: { username: 'testuser', is_admin: false },
            posts 
        })
        
        // Wait for posts to load and check for edit link (now an icon with title)
        await screen.findByText('My Post')
        expect(screen.getByTitle('Edit post')).toBeInTheDocument()
    })

    it('hides edit button for non-authors', async () => {
        const posts = [
            { id: 1, title: 'Other Post', content: 'Content', author: 'otheruser', created_at: '2024-01-01T00:00:00', tags: [] }
        ]
        renderWithProviders(<Home />, { 
            user: { username: 'testuser', is_admin: false },
            posts 
        })
        
        await screen.findByText('Other Post')
        expect(screen.queryByTitle('Edit post')).not.toBeInTheDocument()
    })

    it('shows edit button for admin on any post', async () => {
        const posts = [
            { id: 1, title: 'Other Post', content: 'Content', author: 'otheruser', created_at: '2024-01-01T00:00:00', tags: [] }
        ]
        renderWithProviders(<Home />, { 
            user: { username: 'admin', is_admin: true },
            posts 
        })
        
        await screen.findByText('Other Post')
        expect(screen.getByTitle('Edit post')).toBeInTheDocument()
    })

    it('displays tags on posts', async () => {
        const posts = [
            { id: 1, title: 'Tagged Post', content: 'Content with tags', author: 'testuser', created_at: '2024-01-01T00:00:00', tags: ['python', 'flask', 'tutorial'] }
        ]
        renderWithProviders(<Home />, { posts })
        
        await screen.findByText('Tagged Post')
        expect(screen.getByText('python')).toBeInTheDocument()
        expect(screen.getByText('flask')).toBeInTheDocument()
        expect(screen.getByText('tutorial')).toBeInTheDocument()
    })

    it('displays tag filter bar when tags exist', async () => {
        const posts = [
            { id: 1, title: 'Post 1', content: 'Content', author: 'user1', created_at: '2024-01-01T00:00:00', tags: ['python'] }
        ]
        const tags = [
            { id: 1, name: 'python' },
            { id: 2, name: 'flask' }
        ]
        renderWithProviders(<Home />, { posts, tags })
        
        await screen.findByText('Post 1')
        expect(screen.getByText('Filter by tag:')).toBeInTheDocument()
    })

    it('filters posts when clicking on a tag in the filter bar', async () => {
        const posts = [
            { id: 1, title: 'Python Post', content: 'Content', author: 'user1', created_at: '2024-01-01T00:00:00', tags: ['python'] },
            { id: 2, title: 'Flask Post', content: 'Content', author: 'user2', created_at: '2024-01-02T00:00:00', tags: ['flask'] }
        ]
        const tags = [
            { id: 1, name: 'python' },
            { id: 2, name: 'flask' }
        ]
        renderWithProviders(<Home />, { posts, tags })
        
        await screen.findByText('Python Post')
        
        // Find the filter bar tag buttons (they appear in the filter bar)
        const filterButtons = screen.getAllByRole('button')
        const pythonFilterButton = filterButtons.find(btn => btn.textContent === 'python')
        
        expect(pythonFilterButton).toBeTruthy()
        fireEvent.click(pythonFilterButton)
        
        // After clicking, the Clear filter button should appear
        await waitFor(() => {
            expect(screen.getByText('Clear filter')).toBeInTheDocument()
        })
    })

    it('shows Clear filter button when a tag is selected', async () => {
        const posts = [
            { id: 1, title: 'Test Post', content: 'Content', author: 'user1', created_at: '2024-01-01T00:00:00', tags: ['python'] }
        ]
        const tags = [
            { id: 1, name: 'python' }
        ]
        renderWithProviders(<Home />, { posts, tags })
        
        await screen.findByText('Test Post')
        
        // Initially, Clear filter should not be visible
        expect(screen.queryByText('Clear filter')).not.toBeInTheDocument()
        
        // Click on a tag filter button
        const pythonButton = screen.getAllByRole('button').find(btn => btn.textContent === 'python')
        fireEvent.click(pythonButton)
        
        // Now Clear filter should be visible
        await waitFor(() => {
            expect(screen.getByText('Clear filter')).toBeInTheDocument()
        })
    })

    it('clears filter when clicking Clear filter button', async () => {
        const posts = [
            { id: 1, title: 'Test Post', content: 'Content', author: 'user1', created_at: '2024-01-01T00:00:00', tags: ['python'] }
        ]
        const tags = [
            { id: 1, name: 'python' }
        ]
        renderWithProviders(<Home />, { posts, tags })
        
        await screen.findByText('Test Post')
        
        // Click on a tag to activate filter
        const pythonButton = screen.getAllByRole('button').find(btn => btn.textContent === 'python')
        fireEvent.click(pythonButton)
        
        // Wait for Clear filter to appear
        await waitFor(() => {
            expect(screen.getByText('Clear filter')).toBeInTheDocument()
        })
        
        // Click Clear filter
        fireEvent.click(screen.getByText('Clear filter'))
        
        // Clear filter should disappear
        await waitFor(() => {
            expect(screen.queryByText('Clear filter')).not.toBeInTheDocument()
        })
    })

    it('strips HTML tags from post preview content', async () => {
        const posts = [
            { 
                id: 1, 
                title: 'Rich Text Post', 
                content: '<p><strong>Bold text</strong> and <em>italic text</em></p><ul><li>Item 1</li></ul>', 
                author: 'testuser', 
                created_at: '2024-01-01T00:00:00', 
                tags: [] 
            }
        ]
        renderWithProviders(<Home />, { posts })
        
        await screen.findByText('Rich Text Post')
        
        // Should show plain text without HTML tags
        expect(screen.getByText(/Bold text and italic text/)).toBeInTheDocument()
        // Should NOT show raw HTML tags
        expect(screen.queryByText(/<strong>/)).not.toBeInTheDocument()
        expect(screen.queryByText(/<\/p>/)).not.toBeInTheDocument()
    })
})
