import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

function StaffDashboard() {
    const { user } = useAuth();
    const [myScans, setMyScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editContent, setEditContent] = useState('');

    const fetchMyScans = async () => {
        try {
            const token = user?.token;
            const response = await axios.get('http://localhost:5000/api/scans/my', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMyScans(response.data);
        } catch (error) {
            console.error("Error fetching my scans:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyScans();
    }, []);

    const handleEdit = (scan) => {
        setEditingId(scan.id);
        setEditContent(scan.content);
    };

    const handleUpdate = async (scanId) => {
        try {
            const token = user?.token;
            await axios.put(
                `http://localhost:5000/api/scans/${scanId}`,
                { content: editContent },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert('Cập nhật scan thành công!');
            setEditingId(null);
            fetchMyScans();
        } catch (error) {
            alert(error.response?.data?.message || 'Lỗi cập nhật scan');
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditContent('');
    };

    if (loading) {
        return <div className="p-4">Đang tải dữ liệu...</div>;
    }

    return (
        <div className="container mx-auto p-4">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h1 className="text-3xl font-bold text-gray-800">📋 Bản ghi của tôi</h1>
                <p className="text-gray-600 mt-2">
                    Xin chào, {user?.username}! Bạn có {myScans.length} bản ghi quét.
                </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
                {myScans.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                        <p>Bạn chưa có bản ghi quét nào.</p>
                        <p className="mt-2">Hãy quét QR/Barcode để tạo bản ghi mới!</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-4 py-2 text-left">ID</th>
                                    <th className="px-4 py-2 text-left">Nội dung</th>
                                    <th className="px-4 py-2 text-left">Thời gian quét</th>
                                    <th className="px-4 py-2 text-left">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myScans.map((scan) => (
                                    <tr key={scan.id} className="border-b hover:bg-gray-50">
                                        <td className="px-4 py-2">{scan.id}</td>
                                        <td className="px-4 py-2">
                                            {editingId === scan.id ? (
                                                <input
                                                    type="text"
                                                    value={editContent}
                                                    onChange={(e) => setEditContent(e.target.value)}
                                                    className="border rounded px-2 py-1 w-full"
                                                />
                                            ) : (
                                                <span className="font-mono text-sm">{scan.content}</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2 text-sm">
                                            {new Date(scan.timestamp).toLocaleString('vi-VN')}
                                        </td>
                                        <td className="px-4 py-2">
                                            {editingId === scan.id ? (
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleUpdate(scan.id)}
                                                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                                                    >
                                                        ✓ Lưu
                                                    </button>
                                                    <button
                                                        onClick={handleCancelEdit}
                                                        className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded text-sm"
                                                    >
                                                        ✗ Hủy
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => handleEdit(scan)}
                                                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                                                >
                                                    ✏️ Sửa
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-2">💡 Ghi chú:</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Bạn chỉ có thể xem và chỉnh sửa các bản ghi quét của mình</li>
                    <li>• Để tạo bản ghi mới, hãy sử dụng chức năng quét QR/Barcode</li>
                    <li>• Thời gian quét được ghi nhận tự động khi bạn quét mã</li>
                </ul>
            </div>
        </div>
    );
}

export default StaffDashboard;
