import React from 'react';
import PropTypes from 'prop-types';
import { Card, Table, Button } from '../common';
import { toVietnameseDateTime } from '../../utils/dateUtils';

const ScanManagement = ({ scans, onDeleteScan, loading }) => {
    const columns = [
        {
            header: 'ID',
            accessor: 'id',
            width: '60px',
        },
        {
            header: 'Nội dung',
            render: (scan) => (
                <span className="font-mono text-sm">{scan.content}</span>
            ),
        },
        {
            header: 'User',
            accessor: 'username',
            cellClassName: 'font-semibold',
        },
        {
            header: 'Role',
            render: (scan) => (
                <span className={`px-2 py-1 rounded text-xs font-semibold ${scan.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                    {scan.role || 'N/A'}
                </span>
            ),
            width: '100px',
        },
        {
            header: 'Thời gian',
            render: (scan) => (
                <span className="text-sm">{toVietnameseDateTime(scan.timestamp)}</span>
            ),
        },
        {
            header: 'Thao tác',
            render: (scan) => (
                <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(scan.id)}
                >
                    🗑️ Xóa
                </Button>
            ),
            width: '120px',
        },
    ];

    const handleDelete = async (scanId) => {
        if (window.confirm('Bạn có chắc muốn xóa scan này?')) {
            try {
                await onDeleteScan(scanId);
            } catch (err) {
                alert(err.message || 'Lỗi xóa scan');
            }
        }
    };

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                    📱 Danh sách Scans ({scans.length})
                </h2>
            </div>

            <Card>
                <Table
                    columns={columns}
                    data={scans}
                    loading={loading}
                    emptyMessage="Chưa có bản ghi quét nào"
                />
            </Card>
        </div>
    );
};

ScanManagement.propTypes = {
    scans: PropTypes.array.isRequired,
    onDeleteScan: PropTypes.func.isRequired,
    loading: PropTypes.bool,
};

export default ScanManagement;
