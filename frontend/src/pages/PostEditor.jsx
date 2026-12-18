import { useEffect, useState, useRef, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContextValues';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import '../quill-custom.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

export default function PostEditor() {
    const { id } = useParams();
    const { api } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(() => ({ title: '', content: '', tags: '' }));
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [existingImage, setExistingImage] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    // Quill editor modules configuration
    const modules = useMemo(() => ({
        toolbar: [
            ['bold', 'italic'],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            ['link'],
            ['clean']
        ],
    }), []);

    const formats = ['bold', 'italic', 'list', 'link'];

    useEffect(() => {
        if (id) {
            api.get(`/posts/${id}`)
                .then(res => {
                    setFormData({ 
                        title: res.data.title, 
                        content: res.data.content,
                        tags: res.data.tags ? res.data.tags.join(', ') : ''
                    });
                    if (res.data.image_filename) {
                        setExistingImage(res.data.image_filename);
                    }
                })
                .catch(() => alert('Failed to load post'));
        }
    }, [id, api]);

    const validateFile = (file) => {
        if (file.size > MAX_FILE_SIZE) {
            alert('Image must be less than 2MB');
            return false;
        }
        if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
            alert('Only PNG and JPG images are allowed');
            return false;
        }
        return true;
    };

    const handleFile = (file) => {
        if (file && validateFile(file)) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setRemoveImage(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        handleFile(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        
        const file = e.dataTransfer.files[0];
        handleFile(file);
    };

    const handleDropzoneClick = () => {
        fileInputRef.current?.click();
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
        setExistingImage(null);
        setRemoveImage(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const formDataToSend = new FormData();
            formDataToSend.append('title', formData.title);
            formDataToSend.append('content', formData.content);
            formDataToSend.append('tags', formData.tags);
            
            if (imageFile) {
                formDataToSend.append('image', imageFile);
            }
            if (removeImage) {
                formDataToSend.append('remove_image', 'true');
            }

            if (id) {
                await api.put(`/posts/${id}`, formDataToSend, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await api.post('/posts', formDataToSend, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            navigate('/');
        } catch {
            alert('Failed to save post');
        }
    };

    const currentImage = imagePreview || (existingImage && !removeImage ? `${API_URL}/uploads/${existingImage}` : null);

    return (
        <div className="container">
            <h1 className="text-3xl font-bold mb-6">{id ? 'Edit Post' : 'New Post'}</h1>
            <div className="card">
                <form onSubmit={handleSubmit}>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                    <input 
                        type="text" 
                        value={formData.title} 
                        onChange={e => setFormData({...formData, title: e.target.value})} 
                        required 
                        className="input"
                    />
                    
                    <label className="block text-sm font-medium text-slate-700 mb-1">Content</label>
                    <div className="mb-4" style={{ minHeight: '340px' }}>
                        <ReactQuill 
                            theme="snow"
                            value={formData.content}
                            onChange={(value) => setFormData({...formData, content: value})}
                            modules={modules}
                            formats={formats}
                            className="bg-white rounded"
                            style={{ height: '300px' }}
                        />
                    </div>

                    <label className="block text-sm font-medium text-slate-700 mb-1">Tags (comma-separated)</label>
                    <input 
                        type="text" 
                        value={formData.tags} 
                        onChange={e => setFormData({...formData, tags: e.target.value})} 
                        placeholder="e.g. python, flask, tutorial"
                        className="input"
                    />

                    <label className="block text-sm font-medium text-slate-700 mb-1">Image (PNG, JPG - max 2MB)</label>
                    
                    {/* Hidden file input */}
                    <input 
                        ref={fileInputRef}
                        type="file" 
                        accept=".png,.jpg,.jpeg"
                        onChange={handleImageChange}
                        className="hidden"
                    />
                    
                    {/* Drag and Drop Zone */}
                    {!currentImage && (
                        <div
                            onClick={handleDropzoneClick}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`
                                border-2 border-dashed rounded-lg p-8 mb-4 text-center cursor-pointer
                                transition-all duration-200 ease-in-out
                                ${isDragging 
                                    ? 'border-blue-500 bg-blue-50' 
                                    : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                                }
                            `}
                        >
                            <div className="flex flex-col items-center gap-2">
                                <svg 
                                    xmlns="http://www.w3.org/2000/svg" 
                                    width="48" 
                                    height="48" 
                                    viewBox="0 0 24 24" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    strokeWidth="1.5" 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round"
                                    className={isDragging ? 'text-blue-500' : 'text-slate-400'}
                                >
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="17 8 12 3 7 8" />
                                    <line x1="12" y1="3" x2="12" y2="15" />
                                </svg>
                                <p className={`text-sm ${isDragging ? 'text-blue-600' : 'text-slate-500'}`}>
                                    {isDragging ? 'Drop your image here' : 'Drag and drop an image, or click to select'}
                                </p>
                                <p className="text-xs text-slate-400">PNG, JPG up to 2MB</p>
                            </div>
                        </div>
                    )}
                    
                    {/* Image Preview */}
                    {currentImage && (
                        <div className="mb-4">
                            <div className="relative inline-block">
                                <img 
                                    src={currentImage} 
                                    alt="Preview" 
                                    className="max-w-xs max-h-48 rounded border"
                                />
                                <button 
                                    type="button" 
                                    onClick={handleRemoveImage}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                                    title="Remove image"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    )}
                    
                    <button type="submit" className="btn">Save Post</button>
                </form>
            </div>
        </div>
    );
}
