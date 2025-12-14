import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ScanService from '../services/scan.service';
import { Card, Table, Button, Loading, Alert, Input } from '../components/common';
import { toVietnameseDateTime } from '../utils/dateUtils';
import { STATUS_TYPES } from '../constants';

const StaffDashboard = () => {
    const { user } = useAuth();
    const [myScans, setMyScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [editContent, setEditContent] = useState('');

    // Fetch user's scans
    const fetchMyScans = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await ScanService.getMyScanRecords();
            setMyScans(response.data);
        } catch (err) {
            console.error('Error fetching my scans:', err);
            setError(err.message || 'Lỗi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyScans();
    }, []);

    // Edit handlers
    const handleEdit = (scan) => {
        setEditingId(scan.id);
        setEditContent(scan.content);
    };

    const handleUpdate = async (scanId) => {
        try {
            await ScanService.updateScanRecord(scanId, { content: editContent });
            alert('Cập nhật scan thành công!');
            setEditingId(null);
            setEditContent('');
            await fetchMyScans();
        } catch (err) {
            alert(err.message || 'Lỗi cập nhật scan');
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditContent('');
    };

    // Table columns
    const columns = [
        {
            header: 'ID',
            accessor: 'id',
            width: '60px',
        },
        {
            header: 'Nội dung',
            render: (scan) => (
                editingId === scan.id ? (
                    <input
                        type="text"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="border rounded px-2 py-1 w-full focus:outline-none focus:border-blue-500"
                        autoFocus
                    />
                ) : (
                    <span className="font-mono text-sm">{scan.content}</span>
                )
            ),
        },
        {
            header: 'Thời gian quét',
            render: (scan) => (
                <span className="text-sm">{toVietnameseDateTime(scan.timestamp)}</span>
            ),
        },
        {
            header: 'Thao tác',
            render: (scan) => (
                editingId === scan.id ? (
                    <div className="flex space-x-2">
                        <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleUpdate(scan.id)}
                        >
                            ✓ Lưu
                        </Button>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleCancelEdit}
                        >
                            ✗ Hủy
                        </Button>
                    </div>
                ) : (
                    <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleEdit(scan)}
                    >
                        ✏️ Sửa
                    </Button>
                )
            ),
            width: '150px',
        },
    ];

    if (loading) {
        return <Loading message="Đang tải dữ liệu..." />;
    }

    return (
        <div className="container mx-auto px-4 py-6">
            {/* Header */}
            <Card className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            📋 Bản ghi của tôi
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Xin chào, <span className="font-semibold">{user?.username}</span>!
                            Bạn có <span className="font-bold text-blue-600">{myScans.length}</span> bản ghi quét.
                        </p>
                    </div>
                    <button
                        onClick={fetchMyScans}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded flex items-center space-x-2 transition-colors"
                        title="Làm mới dữ liệu"
                    >
                        <span>🔄</span>
                        <span>Làm mới</span>
                    </button>
                </div>
            </Card>

            {/* Error Alert */}
            {error && (
                <Alert
                    type={STATUS_TYPES.ERROR}
                    message={error}
                    className="mb-6"
                    onClose={() => setError(null)}
                />
            )}

            {/* Scans Table */}
            <Card>
                {myScans.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-gray-400 text-6xl mb-4">📱</div>
                        <p className="text-xl text-gray-600 mb-2">
                            Bạn chưa có bản ghi quét nào
                        </p>
                        <p className="text-gray-500 mb-6">
                            Hãy quét QR/Barcode để tạo bản ghi mới!
                        </p>
                        <Button
                            variant="primary"
                            onClick={() => window.location.href = '/scan'}
                        >
                            📱 Đi tới trang quét
                        </Button>
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        data={myScans}
                        loading={false}
                        emptyMessage="Không có bản ghi nào"
                    />
                )}
            </Card>

            {/* Instructions */}
            <Card className="mt-6 bg-blue-50 border-blue-200">
                <h3 className="font-semibold text-blue-800 mb-3 text-lg">
                    💡 Ghi chú:
                </h3>
                <ul className="text-sm text-blue-700 space-y-2">
                    <li className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>Bạn chỉ có thể xem và chỉnh sửa các bản ghi quét của mình</span>
                    </li>
                    <li className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>Để tạo bản ghi mới, hãy sử dụng chức năng quét QR/Barcode</span>
                    </li>
                    <li className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>Thời gian quét được ghi nhận tự động khi bạn quét mã</span>
                    </li>
                    <li className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>Nhấn nút "Sửa" để chỉnh sửa nội dung đã quét</span>
                    </li>
                </ul>
            </Card>
        </div>
    );
};

export default StaffDashboard;
