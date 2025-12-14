import React from 'react';
import PropTypes from 'prop-types';
import { Card } from '../common';
import { toVietnameseDateTime } from '../../utils/dateUtils';

const StatisticsView = ({ stats }) => {
    if (!stats) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-500">Đang tải thống kê...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm font-semibold">Tổng số Scans</p>
                            <p className="text-4xl font-bold mt-2">
                                {stats.totalScans?.[0]?.count || 0}
                            </p>
                        </div>
                        <div className="text-5xl opacity-20">📱</div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm font-semibold">Tổng số Users</p>
                            <p className="text-4xl font-bold mt-2">
                                {stats.totalUsers?.[0]?.count || 0}
                            </p>
                        </div>
                        <div className="text-5xl opacity-20">👥</div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm font-semibold">Scan hôm nay</p>
                            <p className="text-4xl font-bold mt-2">
                                {stats.todayScans || 0}
                            </p>
                        </div>
                        <div className="text-5xl opacity-20">📊</div>
                    </div>
                </Card>
            </div>

            {/* Scans by User */}
            <Card title="📊 Scans theo User">
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                    Username
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                    Số lượng Scan
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                                    Tỷ lệ
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {stats.scansByUser?.map((item, idx) => {
                                const total = stats.totalScans?.[0]?.count || 1;
                                const percentage = ((item.scan_count / total) * 100).toFixed(1);

                                return (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                            {item.username}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-700">
                                            <span className="font-bold text-blue-600">{item.scan_count}</span>
                                        </td>
                                        <td className="px-4 py-3 text-sm">
                                            <div className="flex items-center">
                                                <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                                    <div
                                                        className="bg-blue-500 h-2 rounded-full"
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-gray-600">{percentage}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Recent Scans */}
            <Card title="🕒 10 Scans gần nhất">
                {stats.recentScans && stats.recentScans.length > 0 ? (
                    <div className="space-y-3">
                        {stats.recentScans.map((scan) => (
                            <div key={scan.id} className="border-b pb-3 last:border-b-0">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <p className="font-mono text-sm text-gray-900 break-all">
                                            {scan.content}
                                        </p>
                                        <p className="text-xs text-gray-600 mt-1">
                                            👤 <span className="font-semibold">{scan.username}</span>
                                            {' • '}
                                            🕐 {toVietnameseDateTime(scan.created_at || scan.timestamp)}
                                        </p>
                                    </div>
                                    <span className={`ml-3 px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${scan.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                        }`}>
                                        {scan.role}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-8">Chưa có scan nào</p>
                )}
            </Card>
        </div>
    );
};

StatisticsView.propTypes = {
    stats: PropTypes.object,
};

export default StatisticsView;
