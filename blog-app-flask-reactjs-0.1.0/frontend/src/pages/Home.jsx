import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContextValues';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';

// Helper to strip HTML tags for preview
const stripHtml = (html) => {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
};

export default function Home() {
    const { api, user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [allTags, setAllTags] = useState([]);
    const [selectedTag, setSelectedTag] = useState(null);

    // Fetch all tags once
    useEffect(() => {
        api.get('/tags')
            .then(res => setAllTags(res.data))
            .catch(err => console.error(err));
    }, [api]);

    // Fetch posts (filtered by tag if selected)
    useEffect(() => {
        const url = selectedTag ? `/posts?tag=${encodeURIComponent(selectedTag)}` : '/posts';
        api.get(url)
            .then(res => setPosts(res.data))
            .catch(err => console.error(err));
    }, [api, selectedTag]);

    const handleTagClick = (tagName) => {
        setSelectedTag(selectedTag === tagName ? null : tagName);
    };

    return (
        <div className="container">
            <h1 className="text-3xl font-bold mb-6">Recent Posts</h1>
            
            {/* Tag Filter Bar */}
            {allTags.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-2 items-center">
                    <span className="text-sm text-slate-500">Filter by tag:</span>
                    {allTags.map(tag => (
                        <button
                            key={tag.id}
                            onClick={() => handleTagClick(tag.name)}
                            className={`tag ${selectedTag === tag.name ? 'active' : ''}`}
                        >
                            {tag.name}
                        </button>
                    ))}
                    {selectedTag && (
                        <button 
                            onClick={() => setSelectedTag(null)}
                            className="text-sm text-blue-600 hover:underline ml-2"
                        >
                            Clear filter
                        </button>
                    )}
                </div>
            )}

            {posts.map(post => (
                <div key={post.id} className="card">
                    <div className="flex gap-4">
                        {/* Post Image Thumbnail */}
                        {post.image_filename && (
                            <div className="flex-shrink-0">
                                <img 
                                    src={`${API_URL}/uploads/${post.image_filename}`}
                                    alt={post.title}
                                    className="w-24 h-24 object-cover rounded"
                                />
                            </div>
                        )}
                        
                        {/* Post Content */}
                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-slate-500 text-sm mb-2">By {post.author} on {new Date(post.created_at).toLocaleDateString()}</p>
                                    <h2 className="text-xl font-semibold mb-2">
                                        <Link to={`/posts/${post.id}`} className="text-blue-600 hover:underline">{post.title}</Link>
                                    </h2>
                                    {/* Display tags */}
                                    {post.tags && post.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mb-2">
                                            {post.tags.map(tagName => (
                                                <span 
                                                    key={tagName} 
                                                    className={`tag ${selectedTag === tagName ? 'active' : ''}`}
                                                    onClick={() => handleTagClick(tagName)}
                                                >
                                                    {tagName}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {user && (user.username === post.author || user.is_admin) && (
                                    <Link to={`/admin/edit/${post.id}`} className="btn btn-warning text-sm p-2" title="Edit post">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                        </svg>
                                    </Link>
                                )}
                            </div>
                            <p className="text-slate-700">{stripHtml(post.content).substring(0, 100)}...</p>
                        </div>
                    </div>
                </div>
            ))}
            {posts.length === 0 && <p className="text-slate-500">{selectedTag ? `No posts with tag "${selectedTag}".` : 'No posts yet.'}</p>}
        </div>
    );
}
