import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminService from '../services/admin.service';

function AdminDashboard() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('stats'); // stats, scans, users
    const [scans, setScans] = useState([]);
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showUserModal, setShowUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({ username: '', password: '', role: 'staff' });

    // Fetch data
    const fetchStats = async () => {
        try {
            const response = await AdminService.getStats();
            setStats(response.data);
        } catch (error) {
            console.error("Error fetching stats:", error);
        }
    };

    const fetchScans = async () => {
        try {
            const response = await AdminService.getAllScans();
            setScans(response.data);
        } catch (error) {
            console.error("Error fetching scans:", error);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await AdminService.getAllUsers();
            setUsers(response.data);
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    const fetchAllData = async () => {
        setLoading(true);
        await Promise.all([fetchStats(), fetchScans(), fetchUsers()]);
        setLoading(false);
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    // User Management
    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await AdminService.createUser(formData);
            alert('Tạo user thành công!');
            setShowUserModal(false);
            setFormData({ username: '', password: '', role: 'staff' });
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.message || 'Lỗi tạo user');
        }
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        try {
            await AdminService.updateUser(editingUser.id, {
                username: formData.username,
                role: formData.role
            });
            alert('Cập nhật user thành công!');
            setShowUserModal(false);
            setEditingUser(null);
            setFormData({ username: '', password: '', role: 'staff' });
            fetchUsers();
        } catch (error) {
            alert('Lỗi cập nhật user');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Bạn có chắc muốn xóa user này?')) return;
        try {
            await AdminService.deleteUser(userId);
            alert('Xóa user thành công!');
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.message || 'Lỗi xóa user');
        }
    };

    const handleDeleteScan = async (scanId) => {
        if (!confirm('Bạn có chắc muốn xóa scan này?')) return;
        try {
            await AdminService.deleteScan(scanId);
            alert('Xóa scan thành công!');
            fetchScans();
            fetchStats();
        } catch (error) {
            alert('Lỗi xóa scan');
        }
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({ username: user.username, password: '', role: user.role });
        setShowUserModal(true);
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setFormData({ username: '', password: '', role: 'staff' });
        setShowUserModal(true);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-xl">Đang tải dữ liệu...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto p-4">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">🛡️ Bảng điều khiển Admin</h1>
                    <p className="text-gray-600 mt-2">Chào mừng, {user?.username}</p>
                </div>

                {/* Tabs */}
                <div className="bg-white rounded-lg shadow-md mb-6">
                    <div className="flex border-b">
                        <button
                            onClick={() => setActiveTab('stats')}
                            className={`px-6 py-3 font-semibold ${
                                activeTab === 'stats'
                                    ? 'border-b-2 border-blue-500 text-blue-600'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            📊 Thống kê
                        </button>
                        <button
                            onClick={() => setActiveTab('scans')}
                            className={`px-6 py-3 font-semibold ${
                                activeTab === 'scans'
                                    ? 'border-b-2 border-blue-500 text-blue-600'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            📱 Quản lý Scans
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`px-6 py-3 font-semibold ${
                                activeTab === 'users'
                                    ? 'border-b-2 border-blue-500 text-blue-600'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            👥 Quản lý Users
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="p-6">
                        {/* Stats Tab */}
                        {activeTab === 'stats' && stats && (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div className="bg-blue-100 p-6 rounded-lg">
                                        <h3 className="text-lg font-semibold text-blue-800">Tổng số Scans</h3>
                                        <p className="text-4xl font-bold text-blue-900 mt-2">
                                            {stats.totalScans?.[0]?.count || 0}
                                        </p>
                                    </div>
                                    <div className="bg-green-100 p-6 rounded-lg">
                                        <h3 className="text-lg font-semibold text-green-800">Tổng số Users</h3>
                                        <p className="text-4xl font-bold text-green-900 mt-2">
                                            {stats.totalUsers?.[0]?.count || 0}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-white border rounded-lg p-6 mb-6">
                                    <h3 className="text-xl font-semibold mb-4">Scans theo User</h3>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="px-4 py-2 text-left">Username</th>
                                                    <th className="px-4 py-2 text-left">Số lượng Scan</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {stats.scansByUser?.map((item, idx) => (
                                                    <tr key={idx} className="border-b">
                                                        <td className="px-4 py-2">{item.username}</td>
                                                        <td className="px-4 py-2 font-semibold">{item.scan_count}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="bg-white border rounded-lg p-6">
                                    <h3 className="text-xl font-semibold mb-4">10 Scans gần nhất</h3>
                                    <div className="space-y-2">
                                        {stats.recentScans?.map((scan) => (
                                            <div key={scan.id} className="border-b pb-2">
                                                <p className="font-semibold">{scan.content}</p>
                                                <p className="text-sm text-gray-600">
                                                    By: {scan.username} | {new Date(scan.created_at).toLocaleString('vi-VN')}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Scans Tab */}
                        {activeTab === 'scans' && (
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-2xl font-bold">Danh sách Scans ({scans.length})</h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full bg-white border">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="px-4 py-2 text-left">ID</th>
                                                <th className="px-4 py-2 text-left">Nội dung</th>
                                                <th className="px-4 py-2 text-left">User</th>
                                                <th className="px-4 py-2 text-left">Role</th>
                                                <th className="px-4 py-2 text-left">Thời gian</th>
                                                <th className="px-4 py-2 text-left">Thao tác</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {scans.map((scan) => (
                                                <tr key={scan.id} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-2">{scan.id}</td>
                                                    <td className="px-4 py-2 font-mono text-sm">{scan.content}</td>
                                                    <td className="px-4 py-2">{scan.username || 'N/A'}</td>
                                                    <td className="px-4 py-2">
                                                        <span className={`px-2 py-1 rounded text-xs ${
                                                            scan.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                                        }`}>
                                                            {scan.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2 text-sm">
                                                        {new Date(scan.timestamp).toLocaleString('vi-VN')}
                                                    </td>
                                                    <td className="px-4 py-2">
                                                        <button
                                                            onClick={() => handleDeleteScan(scan.id)}
                                                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                                                        >
                                                            Xóa
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Users Tab */}
                        {activeTab === 'users' && (
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-2xl font-bold">Quản lý Users ({users.length})</h2>
                                    <button
                                        onClick={openCreateModal}
                                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                                    >
                                        ➕ Tạo User Mới
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full bg-white border">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="px-4 py-2 text-left">ID</th>
                                                <th className="px-4 py-2 text-left">Username</th>
                                                <th className="px-4 py-2 text-left">Role</th>
                                                <th className="px-4 py-2 text-left">Ngày tạo</th>
                                                <th className="px-4 py-2 text-left">Thao tác</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map((u) => (
                                                <tr key={u.id} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-2">{u.id}</td>
                                                    <td className="px-4 py-2 font-semibold">{u.username}</td>
                                                    <td className="px-4 py-2">
                                                        <span className={`px-2 py-1 rounded text-xs ${
                                                            u.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                                        }`}>
                                                            {u.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2 text-sm">
                                                        {new Date(u.created_at).toLocaleDateString('vi-VN')}
                                                    </td>
                                                    <td className="px-4 py-2">
                                                        <button
                                                            onClick={() => openEditModal(u)}
                                                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm mr-2"
                                                        >
                                                            Sửa
                                                        </button>
                                                        {u.id !== 1 && (
                                                            <button
                                                                onClick={() => handleDeleteUser(u.id)}
                                                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                                                            >
                                                                Xóa
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* User Modal */}
                {showUserModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-full max-w-md">
                            <h3 className="text-xl font-bold mb-4">
                                {editingUser ? 'Chỉnh sửa User' : 'Tạo User Mới'}
                            </h3>
                            <form onSubmit={editingUser ? handleUpdateUser : handleCreateUser}>
                                <div className="mb-4">
                                    <label className="block text-sm font-semibold mb-2">Username</label>
                                    <input
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                        required
                                    />
                                </div>
                                {!editingUser && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-semibold mb-2">Password</label>
                                        <input
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="w-full border rounded px-3 py-2"
                                            required
                                        />
                                    </div>
                                )}
                                <div className="mb-4">
                                    <label className="block text-sm font-semibold mb-2">Role</label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                    >
                                        <option value="staff">Staff</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div className="flex justify-end space-x-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowUserModal(false);
                                            setEditingUser(null);
                                        }}
                                        className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
                                    >
                                        Hủy
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                                    >
                                        {editingUser ? 'Cập nhật' : 'Tạo'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;