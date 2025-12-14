import { useState, useRef, useCallback } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { SCAN_CONFIG, MESSAGES } from '../constants';

export const useScanner = ({ onScanSuccess, onScanError } = {}) => {
    const [isScanning, setIsScanning] = useState(false);
    const [lastScannedContent, setLastScannedContent] = useState(null);
    const [scanStatus, setScanStatus] = useState('');

    const codeReaderRef = useRef(null);
    const isProcessingRef = useRef(false);
    const lastScanTimeRef = useRef(0);

    const initializeReader = useCallback(() => {
        if (!codeReaderRef.current) {
            codeReaderRef.current = new BrowserMultiFormatReader();
        }
        return codeReaderRef.current;
    }, []);

    const handleScanSuccess = useCallback(async (content) => {
        const now = Date.now();

        if (now - lastScanTimeRef.current < SCAN_CONFIG.DEBOUNCE_TIME) return;
        if (content === lastScannedContent) return;
        if (isProcessingRef.current) return;

        isProcessingRef.current = true;
        lastScanTimeRef.current = now;
        setLastScannedContent(content);
        setScanStatus(MESSAGES.SCAN.SUCCESS);

        try {
            if (onScanSuccess) await onScanSuccess(content);
        } catch (error) {
            console.error('Error in scan success handler:', error);
            if (onScanError) onScanError(error);
        } finally {
            isProcessingRef.current = false;
        }
    }, [lastScannedContent, onScanSuccess, onScanError]);

    const startScanning = useCallback(async (videoElement, deviceId = null) => {
        try {
            const reader = initializeReader();
            const videoInputDevices = await reader.listVideoInputDevices();

            if (videoInputDevices.length === 0) throw new Error(MESSAGES.CAMERA.NOT_FOUND);

            let selectedDeviceId = deviceId || videoInputDevices[0].deviceId;

            if (!deviceId) {
                const backCamera = videoInputDevices.find(device =>
                    device.label.toLowerCase().includes('back') ||
                    device.label.toLowerCase().includes('rear') ||
                    device.label.toLowerCase().includes('environment')
                );

                if (backCamera) selectedDeviceId = backCamera.deviceId;
            }

            setIsScanning(true);
            setScanStatus(MESSAGES.CAMERA.READY);

            // Start continuous decode
            await reader.decodeFromVideoDevice(
                selectedDeviceId,
                videoElement,
                (result, error) => {
                    if (result) {
                        const scannedText = result.getText();
                        handleScanSuccess(scannedText);
                    }

                    // Only log errors that are not "NotFoundException"
                    if (error && error.name !== 'NotFoundException') {
                        console.error('Scan error:', error);
                    }
                }
            );

            return true;
        } catch (error) {
            console.error('Failed to start scanning:', error);
            setScanStatus(`Lỗi: ${error.message}`);
            setIsScanning(false);

            if (onScanError) {
                onScanError(error);
            }

            return false;
        }
    }, [initializeReader, handleScanSuccess, onScanError]);
    const stopScanning = useCallback(() => {
        if (codeReaderRef.current) codeReaderRef.current.reset();
        setIsScanning(false);
        setScanStatus('');
    }, []);

    const resetScanner = useCallback(() => {
        isProcessingRef.current = false;
        lastScanTimeRef.current = 0;
        setLastScannedContent(null);
        setScanStatus('');
    }, []);

    const decodeFromImage = useCallback(async (imageFile) => {
        try {
            const reader = initializeReader();
            const result = await reader.decodeFromImageUrl(URL.createObjectURL(imageFile));
            const content = result.getText();
            await handleScanSuccess(content);
            return content;
        } catch (error) {
            console.error('Failed to decode image:', error);
            if (onScanError) onScanError(error);
            throw error;
        }
    }, [initializeReader, handleScanSuccess, onScanError]);

    const cleanup = useCallback(() => {
        stopScanning();
        if (codeReaderRef.current) codeReaderRef.current = null;
    }, [stopScanning]);

    return {
        isScanning,
        scanStatus,
        lastScannedContent,
        startScanning,
        stopScanning,
        resetScanner,
        decodeFromImage,
        cleanup,
    };
};

export default useScanner;
