import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Card from '../common/Card'
import Table from '../common/Table'
import Button from '../common/Button'
import Modal from '../common/Modal'
import Input from '../common/Input'
import Alert from '../common/Alert'
import { toVietnameseDateTime } from '../../utils/dateUtils';

const UserManagement = ({ users, onCreateUser, onUpdateUser, onDeleteUser, loading }) => {
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({ username: '', password: '', role: 'staff' });
    const [error, setError] = useState(null);

    const columns = [
        {
            header: 'ID',
            accessor: 'id',
            width: '60px',
        },
        {
            header: 'Username',
            accessor: 'username',
            cellClassName: 'font-semibold',
        },
        {
            header: 'Role',
            render: (user) => (
                <span className={`px-2 py-1 rounded text-xs font-semibold ${user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                    {user.role}
                </span>
            ),
            width: '100px',
        },
        {
            header: 'Ngày tạo',
            render: (user) => (
                <span className="text-sm">{toVietnameseDateTime(user.created_at)}</span>
            ),
        },
        {
            header: 'Thao tác',
            render: (user) => (
                <div className="flex space-x-2">
                    <Button
                        size="sm"
                        variant="warning"
                        onClick={() => handleEditClick(user)}
                    >
                        ✏️ Sửa
                    </Button>
                    {user.id !== 1 && (
                        <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDeleteClick(user.id)}
                        >
                            🗑️ Xóa
                        </Button>
                    )}
                </div>
            ),
            width: '200px',
        },
    ];

    const handleEditClick = (user) => {
        setEditingUser(user);
        setFormData({ username: user.username, password: '', role: user.role });
        setError(null);
        setShowModal(true);
    };

    const handleCreateClick = () => {
        setEditingUser(null);
        setFormData({ username: '', password: '', role: 'staff' });
        setError(null);
        setShowModal(true);
    };

    const handleDeleteClick = async (userId) => {
        if (window.confirm('Bạn có chắc muốn xóa user này?')) {
            try {
                await onDeleteUser(userId);
            } catch (err) {
                alert(err.message || 'Lỗi xóa user');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            if (editingUser) {
                await onUpdateUser(editingUser.id, {
                    username: formData.username,
                    role: formData.role,
                });
            } else {
                if (!formData.password) {
                    setError('Vui lòng nhập mật khẩu');
                    return;
                }
                await onCreateUser(formData);
            }
            setShowModal(false);
        } catch (err) {
            setError(err.message || 'Có lỗi xảy ra');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                    👥 Quản lý Users ({users.length})
                </h2>
                <Button variant="primary" onClick={handleCreateClick}>
                    ➕ Tạo User Mới
                </Button>
            </div>

            <Card>
                <Table
                    columns={columns}
                    data={users}
                    loading={loading}
                    emptyMessage="Không có user nào"
                />
            </Card>

            {/* User Form Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingUser ? '✏️ Chỉnh sửa User' : '➕ Tạo User Mới'}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Username"
                        type="text"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        required
                        placeholder="Nhập tên đăng nhập"
                    />

                    {!editingUser && (
                        <Input
                            label="Password"
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                            placeholder="Nhập mật khẩu"
                        />
                    )}

                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Role <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            required
                        >
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    {error && (
                        <Alert type="error" message={error} />
                    )}

                    <div className="flex justify-end space-x-2 pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setShowModal(false)}
                        >
                            Hủy
                        </Button>
                        <Button type="submit" variant="primary">
                            {editingUser ? 'Cập nhật' : 'Tạo mới'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

UserManagement.propTypes = {
    users: PropTypes.array.isRequired,
    onCreateUser: PropTypes.func.isRequired,
    onUpdateUser: PropTypes.func.isRequired,
    onDeleteUser: PropTypes.func.isRequired,
    loading: PropTypes.bool,
};

export default UserManagement;
