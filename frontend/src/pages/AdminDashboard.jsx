import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminService from '../services/admin.service';
import { Card, Loading } from '../components/common';
import { UserManagement, ScanManagement, StatisticsView } from '../components/admin';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('stats');
    const [scans, setScans] = useState([]);
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch all data
    const fetchAllData = async () => {
        setLoading(true);
        setError(null);

        try {
            const [statsRes, scansRes, usersRes] = await Promise.all([
                AdminService.getStats(),
                AdminService.getAllScans(),
                AdminService.getAllUsers(),
            ]);

            setStats(statsRes.data);
            setScans(scansRes.data);
            setUsers(usersRes.data);
        } catch (err) {
            console.error('Error fetching admin data:', err);
            setError(err.message || 'Lỗi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    // User Management Handlers
    const handleCreateUser = async (userData) => {
        try {
            await AdminService.createUser(userData);
            alert('Tạo user thành công!');
            // Refresh users list
            const usersRes = await AdminService.getAllUsers();
            setUsers(usersRes.data);
        } catch (error) {
            console.error('Error creating user:', error);
            throw new Error(error.message || 'Lỗi tạo user');
        }
    };

    const handleUpdateUser = async (userId, userData) => {
        try {
            await AdminService.updateUser(userId, userData);
            alert('Cập nhật user thành công!');
            // Refresh users list
            const usersRes = await AdminService.getAllUsers();
            setUsers(usersRes.data);
        } catch (error) {
            console.error('Error updating user:', error);
            throw new Error(error.message || 'Lỗi cập nhật user');
        }
    };

    const handleDeleteUser = async (userId) => {
        try {
            await AdminService.deleteUser(userId);
            alert('Xóa user thành công!');
            // Refresh users list
            const usersRes = await AdminService.getAllUsers();
            setUsers(usersRes.data);
        } catch (error) {
            console.error('Error deleting user:', error);
            throw new Error(error.message || 'Lỗi xóa user');
        }
    };

    // Scan Management Handlers
    const handleDeleteScan = async (scanId) => {
        try {
            await AdminService.deleteScan(scanId);
            alert('Xóa scan thành công!');
            // Refresh data
            const [scansRes, statsRes] = await Promise.all([
                AdminService.getAllScans(),
                AdminService.getStats(),
            ]);
            setScans(scansRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error('Error deleting scan:', error);
            throw new Error(error.message || 'Lỗi xóa scan');
        }
    };

    // Tab configuration
    const tabs = [
        { id: 'stats', label: '📊 Thống kê', icon: '📊' },
        { id: 'scans', label: '📱 Quản lý Scans', icon: '📱' },
        { id: 'users', label: '👥 Quản lý Users', icon: '👥' },
    ];

    if (loading) {
        return <Loading message="Đang tải dữ liệu admin..." fullScreen />;
    }

    if (error) {
        return (
            <div className="container mx-auto px-4 py-6">
                <Card>
                    <div className="text-center py-12">
                        <div className="text-red-500 text-5xl mb-4">⚠️</div>
                        <p className="text-xl text-gray-700 mb-2">Lỗi tải dữ liệu</p>
                        <p className="text-gray-500 mb-4">{error}</p>
                        <button
                            onClick={fetchAllData}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded"
                        >
                            🔄 Thử lại
                        </button>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 py-6">
                {/* Header */}
                <Card className="mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">
                                🛡️ Bảng điều khiển Admin
                            </h1>
                            <p className="text-gray-600 mt-2">
                                Chào mừng, <span className="font-semibold">{user?.username}</span>
                            </p>
                        </div>
                        <button
                            onClick={fetchAllData}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded flex items-center space-x-2 transition-colors"
                            title="Làm mới dữ liệu"
                        >
                            <span>🔄</span>
                            <span>Làm mới</span>
                        </button>
                    </div>
                </Card>

                {/* Tabs */}
                <Card className="mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="flex -mb-px">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-6 py-4 font-semibold text-sm transition-colors ${activeTab === tab.id
                                            ? 'border-b-2 border-blue-500 text-blue-600'
                                            : 'text-gray-600 hover:text-gray-800 hover:border-gray-300'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>
                </Card>

                {/* Tab Content */}
                <div className="animate-fadeIn">
                    {activeTab === 'stats' && <StatisticsView stats={stats} />}

                    {activeTab === 'scans' && (
                        <ScanManagement
                            scans={scans}
                            onDeleteScan={handleDeleteScan}
                            loading={false}
                        />
                    )}

                    {activeTab === 'users' && (
                        <UserManagement
                            users={users}
                            onCreateUser={handleCreateUser}
                            onUpdateUser={handleUpdateUser}
                            onDeleteUser={handleDeleteUser}
                            loading={false}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
