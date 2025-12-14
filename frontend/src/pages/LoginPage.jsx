import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/common';

const LoginPage = () => {
    const { login, isAuthenticated, loading, error: authError } = useAuth();
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError(null); // Clear error on input change
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!formData.username || !formData.password) {
            setError('Vui lòng nhập đầy đủ thông tin');
            return;
        }

        try {
            await login(formData.username, formData.password);
        } catch (err) {
            setError(err.message || 'Đăng nhập thất bại');
        }
    };

    // Redirect if already authenticated
    if (isAuthenticated) {
        return null; // AuthContext handles navigation
    }

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50">
            <Card className="max-w-md w-full">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">🔐 Đăng nhập</h1>
                    <p className="text-gray-600 mt-2">Đăng nhập vào hệ thống quản lý</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Tên đăng nhập"
                        type="text"
                        name="username"
                        placeholder="admin hoặc staff"
                        value={formData.username}
                        onChange={handleChange}
                        disabled={loading}
                        required
                        error={null}
                    />

                    <Input
                        label="Mật khẩu"
                        type="password"
                        name="password"
                        placeholder="******"
                        value={formData.password}
                        onChange={handleChange}
                        disabled={loading}
                        required
                        error={null}
                    />

                    {(error || authError) && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                            <p className="text-sm">{error || authError}</p>
                        </div>
                    )}

                    <Button
                        type="submit"
                        variant="primary"
                        fullWidth
                        loading={loading}
                        disabled={loading}
                    >
                        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </Button>
                </form>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-sm text-blue-800 font-semibold mb-2">
                        🔑 Thông tin đăng nhập mặc định:
                    </p>
                    <div className="text-xs text-blue-700 space-y-1">
                        <p>• Admin: username = <code>admin</code>, password = <code>123456</code></p>
                        <p>• Staff: username = <code>staff</code>, password = <code>123456</code></p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default LoginPage;
