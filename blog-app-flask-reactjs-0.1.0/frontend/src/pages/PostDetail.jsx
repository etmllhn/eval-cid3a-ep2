import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContextValues';
import '../post-content.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';

export default function PostDetail() {
    const { id } = useParams();
    const { api, user } = useAuth();
    const [post, setPost] = useState(null);
    const [comment, setComment] = useState('');

    useEffect(() => {
        const fetchPost = () => {
            api.get(`/posts/${id}`)
                .then(res => setPost(res.data))
                .catch(err => console.error(err));
        };
        fetchPost();
    }, [id, api]);

    const handleComment = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/posts/${id}/comments`, { content: comment });
            setComment('');
            const res = await api.get(`/posts/${id}`);
            setPost(res.data);
        } catch {
            alert('Failed to post comment');
        }
    };

    if (!post) return <div className="container text-slate-500">Loading...</div>;

    return (
        <div className="container">
            <div className="card">
                {/* Post Image */}
                {post.image_filename && (
                    <img 
                        src={`${API_URL}/uploads/${post.image_filename}`}
                        alt={post.title}
                        className="w-full max-h-96 object-cover rounded mb-4"
                    />
                )}
                <p className="text-slate-500 mb-4">By {post.author} on {new Date(post.created_at).toLocaleDateString()}</p>
                <h1 className="text-3xl font-bold mb-2">{post.title}</h1>
                <div 
                    className="post-content text-slate-700"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                />
            </div>

            <div className="card">
                <h3 className="text-xl font-semibold mb-4">Comments</h3>
                {post.comments && post.comments.map(c => (
                    <div key={c.id} className="border-b border-slate-100 py-3">
                        <p className="text-slate-700" style={{ overflowWrap: 'break-word', wordBreak: 'break-word' }}>{c.content}</p>
                        <small className="text-slate-500">{c.author} - {new Date(c.created_at).toLocaleString()}</small>
                    </div>
                ))}
                {post.comments && post.comments.length === 0 && <p className="text-slate-500">No comments yet.</p>}

                {user ? (
                    <form onSubmit={handleComment} className="mt-4">
                        <textarea 
                            value={comment} 
                            onChange={e => setComment(e.target.value)} 
                            placeholder="Add a comment..." 
                            required 
                            className="input"
                            rows="3"
                        />
                        <button type="submit" className="btn">Post Comment</button>
                    </form>
                ) : (
                    <p className="mt-4 text-slate-500">Please login to comment.</p>
                )}
            </div>
        </div>
    );
}
