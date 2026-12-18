import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContextValues';
import { Link, useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
    const { api } = useAuth();
    const [posts, setPosts] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPosts = () => {
            api.get('/posts')
                .then(res => setPosts(res.data))
                .catch(err => console.error(err));
        };
        fetchPosts();
    }, [api]);

    const handleDelete = async (id) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/posts/${id}`);
            api.get('/posts').then(res => setPosts(res.data));
        } catch {
             alert('Failed to delete');
        }
    };

    return (
        <div className="container">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                <button onClick={() => navigate('/admin/new')} className="btn">Create New Post</button>
            </div>
            
            {posts.map(post => (
                <div key={post.id} className="card flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-semibold">{post.title}</h3>
                        <p className="text-sm text-slate-500">{new Date(post.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => navigate(`/admin/edit/${post.id}`)}
                            className="btn btn-warning"
                        >
                            Edit
                        </button>
                        <button 
                            onClick={() => handleDelete(post.id)}
                            className="btn btn-danger"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
