import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCamera, useScanner } from '../hooks';
import ScanService from '../services/scan.service';
import { Card, Button, Alert } from '../components/common';
import { toMySQLDateTime, toVietnameseDateTime } from '../utils/dateUtils';
import { STATUS_TYPES } from '../constants';

const ScanPage = () => {
    const { user } = useAuth();
    const [scanResult, setScanResult] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // Use custom hooks
    const { videoRef, status: cameraStatus, isReady: cameraReady, startCamera, stopCamera } = useCamera();

    const {
        isScanning,
        scanStatus,
        startScanning,
        stopScanning,
        resetScanner
    } = useScanner({
        onScanSuccess: handleScanSuccess,
        onScanError: (error) => {
            console.error('Scanner error:', error);
        }
    });

    // Start camera and scanning when component mounts
    useEffect(() => {
        const initialize = async () => {
            const cameraStarted = await startCamera();
            if (cameraStarted && videoRef.current) {
                await startScanning(videoRef.current);
            }
        };

        initialize();

        // Cleanup on unmount
        return () => {
            stopScanning();
            stopCamera();
        };
    }, []);

    /**
     * Handle successful scan
     */
    async function handleScanSuccess(content) {
        // Stop scanning immediately after successful scan
        stopScanning();
        stopCamera();
        setIsSaving(true);

        const scanData = {
            content,
            user_id: user?.id || 1,
            timestamp: toMySQLDateTime(),
        };

        try {
            const response = await ScanService.createScanRecord(scanData);

            console.log('✓ Scan saved to database:', response.data);

            setScanResult({
                success: true,
                type: STATUS_TYPES.SUCCESS,
                data: {
                    scannedValue: content,
                    scanId: response.data.id,
                    username: user?.username || 'Unknown',
                    timestamp: scanData.timestamp,
                },
                message: '✓ Đã lưu vào database thành công!',
            });
        } catch (error) {
            console.error('❌ Error saving scan:', error);

            setScanResult({
                success: false,
                type: STATUS_TYPES.ERROR,
                data: {
                    scannedValue: content,
                    error: error.message || 'Unknown error',
                    errorDetail: error.data?.error || '',
                    userId: user?.id || 'N/A',
                    username: user?.username || 'N/A',
                },
                message: 'Quét thành công nhưng không lưu được vào database!',
            });
        } finally {
            setIsSaving(false);
        }
    }

    /**
     * Handle scan again
     */
    const handleScanAgain = async () => {
        setScanResult(null);
        resetScanner();

        const cameraStarted = await startCamera();
        if (cameraStarted && videoRef.current) {
            await startScanning(videoRef.current);
        }
    };

    return (
        <div className="container mx-auto px-4 py-6">
            <Card
                title="📱 Quét Mã Vạch/QR Code"
                subtitle="Đưa camera vào vị trí quét mã"
            >
                {/* Video Preview */}
                <div className="relative max-w-2xl mx-auto mb-6">
                    <div className="relative border-4 border-gray-700 bg-black rounded-lg overflow-hidden">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className="w-full"
                            style={{ maxHeight: '500px' }}
                        />

                        {/* Scanning Frame Overlay */}
                        {isScanning && !scanResult && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-4/5 h-4/5 border-4 border-red-500 opacity-70 rounded-lg animate-pulse"></div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Display */}
                <div className="mb-6">
                    <div className="bg-gray-100 rounded-lg p-4 text-center">
                        <p className="text-sm text-gray-600">
                            <strong>Trạng thái Camera:</strong> {cameraStatus}
                        </p>
                        {scanStatus && (
                            <p className="text-sm text-gray-600 mt-2">
                                <strong>Trạng thái Quét:</strong> {scanStatus}
                            </p>
                        )}
                        {isSaving && (
                            <p className="text-sm text-blue-600 mt-2 font-semibold">
                                ⏳ Đang lưu vào database...
                            </p>
                        )}
                    </div>
                </div>

                {/* Scan Result */}
                {scanResult && (
                    <div className="space-y-4">
                        <Alert
                            type={scanResult.type}
                            title={scanResult.success ? 'Quét thành công!' : 'Lỗi lưu dữ liệu'}
                            message={scanResult.message}
                        />

                        {/* Scanned Content */}
                        <Card className="bg-gray-50">
                            <div className="space-y-3">
                                <div>
                                    <p className="text-sm font-semibold text-gray-700 mb-1">
                                        📋 Nội dung QR/Barcode:
                                    </p>
                                    <p className="text-lg font-mono text-gray-900 break-all bg-white p-3 rounded border">
                                        {scanResult.data?.scannedValue}
                                    </p>
                                </div>

                                {/* Success Details */}
                                {scanResult.success && scanResult.data?.scanId && (
                                    <div className="bg-green-50 p-3 rounded border border-green-200">
                                        <p className="text-sm text-green-800">
                                            <strong>Scan ID:</strong> {scanResult.data.scanId}
                                        </p>
                                        <p className="text-sm text-green-800">
                                            <strong>Người quét:</strong> {scanResult.data.username}
                                        </p>
                                        <p className="text-sm text-green-800">
                                            <strong>Thời gian:</strong> {toVietnameseDateTime(scanResult.data.timestamp)}
                                        </p>
                                    </div>
                                )}

                                {/* Error Details */}
                                {!scanResult.success && scanResult.data?.error && (
                                    <div className="bg-red-50 p-3 rounded border border-red-200">
                                        <p className="text-sm text-red-700 font-semibold">
                                            ❌ Lỗi: {scanResult.data.error}
                                        </p>
                                        {scanResult.data?.errorDetail && (
                                            <p className="text-xs text-red-600 mt-1">
                                                Chi tiết: {scanResult.data.errorDetail}
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-600 mt-2">
                                            User ID: {scanResult.data?.userId} | Username: {scanResult.data?.username}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            💡 Kiểm tra: Backend đang chạy? Database đã có bảng users và scans?
                                        </p>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Scan Again Button */}
                        <div className="flex justify-center">
                            <Button
                                onClick={handleScanAgain}
                                variant="primary"
                                size="lg"
                            >
                                🔄 Quét lại
                            </Button>
                        </div>
                    </div>
                )}

                {/* Instructions */}
                {!scanResult && (
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-semibold text-blue-800 mb-2">💡 Hướng dẫn sử dụng:</h3>
                        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                            <li>Cho phép truy cập camera khi trình duyệt yêu cầu</li>
                            <li>Đưa mã QR/Barcode vào giữa khung hình đỏ</li>
                            <li>Giữ camera ổn định để quét chính xác</li>
                            <li>Hệ thống sẽ tự động lưu kết quả vào database</li>
                        </ul>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default ScanPage;
