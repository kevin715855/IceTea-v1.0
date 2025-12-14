import React, { useState, useEffect, useRef } from 'react';
import ScanService from '../services/scan.service';
import { BrowserMultiFormatReader } from '@zxing/library';
import { useAuth } from '../context/AuthContext';

function ScanPage() {
    const videoRef = useRef(null);
    const [scanStatus, setScanStatus] = useState("Đang chờ quyền truy cập camera...");
    const [scanResult, setScanResult] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const codeReaderRef = useRef(null);
    const { user } = useAuth();
    const isProcessingRef = useRef(false); // Prevent duplicate scans
    const lastScannedRef = useRef(null); // Track last scanned content

    // Hàm khởi động Camera và bắt đầu quét
    const startCamera = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setScanStatus("Lỗi: Trình duyệt không hỗ trợ truy cập camera.");
            return;
        }
        
        try {
            setScanStatus("Đang khởi động camera...");
            const codeReader = new BrowserMultiFormatReader();
            codeReaderRef.current = codeReader;
            
            // Lấy danh sách camera có sẵn
            const videoInputDevices = await codeReader.listVideoInputDevices();
            
            if (videoInputDevices.length === 0) {
                setScanStatus("Không tìm thấy camera nào.");
                return;
            }
            
            // Ưu tiên camera sau (environment) nếu có
            let selectedDeviceId = videoInputDevices[0].deviceId;
            const backCamera = videoInputDevices.find(device => 
                device.label.toLowerCase().includes('back') || 
                device.label.toLowerCase().includes('rear') ||
                device.label.toLowerCase().includes('environment')
            );
            
            if (backCamera) {
                selectedDeviceId = backCamera.deviceId;
            }
            
            setScanStatus("Camera đã sẵn sàng. Đang chờ quét mã...");
            setIsScanning(true);
            
            // Bắt đầu quét liên tục
            await codeReader.decodeFromVideoDevice(
                selectedDeviceId,
                videoRef.current,
                (result, error) => {
                    if (result) {
                        const scannedText = result.getText();
                        
                        // Chỉ xử lý nếu chưa đang xử lý và mã khác với lần quét trước
                        if (!isProcessingRef.current && scannedText !== lastScannedRef.current) {
                            isProcessingRef.current = true;
                            lastScannedRef.current = scannedText;
                            handleScanSuccess(scannedText);
                        }
                    }
                    if (error && error.name !== 'NotFoundException') {
                        console.error('Scan error:', error);
                    }
                }
            );
            
        } catch (err) {
            console.error('Camera error:', err);
            if (err.name === 'NotAllowedError') {
                setScanStatus("Bạn đã từ chối quyền truy cập camera. Vui lòng cấp quyền trong cài đặt trình duyệt.");
            } else {
                setScanStatus(`Lỗi truy cập camera: ${err.message}`);
            }
        }
    };

    // Hàm dừng Camera
    const stopCamera = () => {
        if (codeReaderRef.current) {
            codeReaderRef.current.reset();
            codeReaderRef.current = null;
        }
        setIsScanning(false);
    };

    // Khởi động camera khi component mount và dọn dẹp khi unmount
    useEffect(() => {
        startCamera();
        return () => {
            stopCamera();
        };
    }, []);

    // Xử lý khi quét thành công
    const handleScanSuccess = async (content) => {
        stopCamera(); // Dừng camera ngay khi quét thành công
        setScanStatus(`Đã quét thành công! Đang lưu vào database...`);

        // Chuyển đổi sang MySQL datetime format (YYYY-MM-DD HH:MM:SS)
        const now = new Date();
        const mysqlTimestamp = now.toISOString().slice(0, 19).replace('T', ' ');

        const scanData = {
            content,
            user_id: user?.id || 1, // Lấy user_id từ AuthContext
            timestamp: mysqlTimestamp
        };

        try {
            // Gọi lớp dịch vụ để gửi dữ liệu lên Backend
            const response = await ScanService.createScanRecord(scanData); 
            
            console.log('✓ Đã lưu scan vào database:', response.data);
            
            setScanResult({ 
                success: true, 
                data: { 
                    scannedValue: content, 
                    scanId: response.data.id,
                    username: user?.username || 'Unknown',
                    timestamp: scanData.timestamp
                }, 
                message: "✓ Đã lưu vào database thành công!" 
            });
            setScanStatus("Quét và lưu thành công!");

        } catch (error) {
            console.error('❌ Lỗi khi lưu scan:', error);
            console.error('❌ Chi tiết lỗi:', error.response?.data);
            
            const errorMsg = error.response?.data?.message || error.message;
            const errorDetail = error.response?.data?.error || '';
            
            setScanResult({ 
                success: false, 
                data: { 
                    scannedValue: content,
                    error: errorMsg,
                    errorDetail: errorDetail,
                    userId: user?.id || 'N/A',
                    username: user?.username || 'N/A'
                }, 
                message: "Quét thành công nhưng không lưu được vào database!" 
            });
            setScanStatus("Đã quét được mã nhưng lưu thất bại.");
        }
    };
    
    // Hàm quét lại
    const handleScanAgain = () => {
        setScanResult(null);
        isProcessingRef.current = false;
        lastScannedRef.current = null;
        startCamera(); 
    };


    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">Trang Quét Mã Vạch/QR</h2>

            <div className="relative max-w-xl mx-auto border-4 border-gray-700 bg-black">
                {/* Video hiển thị luồng camera */}
                <video ref={videoRef} autoPlay playsInline className="w-full"></video>

                {/* Khung ngắm (Viewfinder) */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-4/5 h-4/5 border-4 border-red-500 opacity-70 rounded-lg"></div>
                </div>
            </div>

            <p className="mt-4 p-2 bg-gray-100 rounded text-center">
                Trạng thái: <strong>{scanStatus}</strong>
            </p>

            {scanResult && (
                <div className={`mt-4 p-4 rounded ${scanResult.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    <p className="font-bold mb-2">🎯 Kết quả quét:</p>
                    
                    <div className="bg-white p-3 rounded border border-gray-300 mb-2">
                        <p className="font-semibold text-gray-700">Nội dung QR/Barcode:</p>
                        <p className="text-gray-900 break-all text-lg">{scanResult.data?.scannedValue}</p>
                    </div>
                    
                    {scanResult.success && scanResult.data?.scanId && (
                        <div className="bg-white p-3 rounded border border-gray-300 mb-2">
                            <p className="text-sm text-gray-600">
                                <strong>Scan ID:</strong> {scanResult.data.scanId}<br/>
                                <strong>Người quét:</strong> {scanResult.data.username}<br/>
                                <strong>Thời gian:</strong> {new Date(scanResult.data.timestamp).toLocaleString('vi-VN')}
                            </p>
                        </div>
                    )}
                    
                    {scanResult.message && (
                        <p className="text-sm font-semibold mb-2">{scanResult.message}</p>
                    )}
                    
                    {!scanResult.success && scanResult.data?.error && (
                        <div className="bg-red-50 p-3 rounded border border-red-300 mb-2">
                            <p className="text-sm text-red-600 font-semibold">❌ Lỗi: {scanResult.data.error}</p>
                            {scanResult.data?.errorDetail && (
                                <p className="text-xs text-red-500 mt-1">Chi tiết: {scanResult.data.errorDetail}</p>
                            )}
                            <p className="text-xs text-gray-600 mt-2">
                                User ID: {scanResult.data?.userId} | Username: {scanResult.data?.username}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                💡 Kiểm tra: Backend đang chạy? Database đã có bảng users và scans?
                            </p>
                        </div>
                    )}
                    
                    <button 
                        onClick={handleScanAgain} 
                        className="mt-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded shadow"
                    >
                        🔄 Quét lại
                    </button>
                </div>
            )}
        </div>
    );
}

export default ScanPage;