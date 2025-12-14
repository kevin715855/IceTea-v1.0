import { useState, useEffect, useRef } from 'react';
import { CAMERA_CONFIG, MESSAGES } from '../constants';

export const useCamera = () => {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const [status, setStatus] = useState(MESSAGES.CAMERA.WAITING);
    const [error, setError] = useState(null);
    const [isReady, setIsReady] = useState(false);
    const [availableDevices, setAvailableDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);

    const getVideoDevices = async () => {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            setAvailableDevices(videoDevices);

            const backCamera = videoDevices.find(device =>
                CAMERA_CONFIG.PREFERRED_CAMERA_LABELS.some(label =>
                    device.label.toLowerCase().includes(label)
                )
            );

            setSelectedDeviceId(backCamera?.deviceId || videoDevices[0]?.deviceId);
            return videoDevices;
        } catch (err) {
            console.error('Error enumerating devices:', err);
            setError(err);
            return [];
        }
    };

    const startCamera = async (deviceId = selectedDeviceId) => {
        if (!navigator.mediaDevices?.getUserMedia) {
            const errorMsg = MESSAGES.CAMERA.NOT_SUPPORTED;
            setStatus(errorMsg);
            setError(new Error(errorMsg));
            return false;
        }

        try {
            setStatus(MESSAGES.CAMERA.STARTING);
            setError(null);

            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }

            const constraints = {
                video: deviceId ? { deviceId: { exact: deviceId } } : CAMERA_CONFIG.VIDEO_CONSTRAINTS,
                audio: false,
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            streamRef.current = stream;
            setStatus(MESSAGES.CAMERA.READY);
            setIsReady(true);
            return true;
        } catch (err) {
            console.error('Camera error:', err);
            let errorMsg = MESSAGES.CAMERA.PERMISSION_DENIED;

            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                errorMsg = MESSAGES.CAMERA.PERMISSION_DENIED;
            } else if (err.name === 'NotFoundError') {
                errorMsg = MESSAGES.CAMERA.NOT_FOUND;
            } else {
                errorMsg = `Lỗi truy cập camera: ${err.message}`;
            }

            setStatus(errorMsg);
            setError(err);
            setIsReady(false);
            return false;
        }
    };

    /**
     * Stop camera stream
     */
    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setIsReady(false);
        setStatus(MESSAGES.CAMERA.WAITING);
    };

    /**
     * Switch camera device
     */
    const switchCamera = async (deviceId) => {
        setSelectedDeviceId(deviceId);
        await startCamera(deviceId);
    };

    /**
     * Check camera permissions
     */
    const checkPermissions = async () => {
        if ('permissions' in navigator) {
            try {
                const result = await navigator.permissions.query({ name: 'camera' });
                console.log(`Camera permission: ${result.state}`);
                return result.state;
            } catch (e) {
                console.error('Cannot query permissions:', e);
                return 'prompt';
            }
        }
        return 'prompt';
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return {
        videoRef,
        status,
        error,
        isReady,
        availableDevices,
        selectedDeviceId,
        startCamera,
        stopCamera,
        switchCamera,
        getVideoDevices,
        checkPermissions,
    };
};

export default useCamera;
