// API Configuration
export const API_CONFIG = {
    // In production, prefer same-origin to avoid mixed-content (HTTPS frontend -> HTTP API).
    // Use VITE_API_BASE_URL to override (e.g. https://api.example.com/api or /api).
    BASE_URL: import.meta.env.VITE_API_BASE_URL
        || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
    TIMEOUT: 10000,
};

// Auth Configuration
export const AUTH_CONFIG = {
    TOKEN_KEY: 'user',
    DEFAULT_ADMIN_USERNAME: 'admin',
    DEFAULT_STAFF_USERNAME: 'staff',
    DEFAULT_PASSWORD: '123456',
};

// User Roles
export const USER_ROLES = {
    ADMIN: 'admin',
    STAFF: 'staff',
    GUEST: 'guest',
};

// Routes
export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    SCAN: '/scan',
    STAFF_DASHBOARD: '/staff',
    ADMIN_DASHBOARD: '/admin',
};

// Camera Configuration
export const CAMERA_CONFIG = {
    PREFERRED_CAMERA_LABELS: ['back', 'rear', 'environment'],
    VIDEO_CONSTRAINTS: {
        facingMode: 'environment',
        width: { ideal: 1280 },
        height: { ideal: 720 },
    },
};

// Scan Configuration
export const SCAN_CONFIG = {
    DEBOUNCE_TIME: 2000, // milliseconds to wait before allowing another scan
    MAX_RETRY_ATTEMPTS: 3,
};

// UI Messages
export const MESSAGES = {
    CAMERA: {
        WAITING: 'Đang chờ quyền truy cập camera...',
        STARTING: 'Đang khởi động camera...',
        READY: 'Camera đã sẵn sàng. Đang chờ quét mã...',
        NOT_FOUND: 'Không tìm thấy camera nào.',
        PERMISSION_DENIED: 'Bạn đã từ chối quyền truy cập camera. Vui lòng cấp quyền trong cài đặt trình duyệt.',
        NOT_SUPPORTED: 'Lỗi: Trình duyệt không hỗ trợ truy cập camera.',
    },
    SCAN: {
        SUCCESS: 'Đã quét thành công! Đang lưu vào database...',
        SAVED: '✓ Đã lưu vào database thành công!',
        ERROR: 'Quét thành công nhưng không lưu được vào database!',
    },
    AUTH: {
        INVALID_CREDENTIALS: 'Tên đăng nhập hoặc mật khẩu không đúng.',
        LOGIN_SUCCESS: 'Đăng nhập thành công!',
        LOGOUT_SUCCESS: 'Đăng xuất thành công!',
    },
    GENERAL: {
        LOADING: 'Đang tải dữ liệu...',
        ERROR: 'Đã xảy ra lỗi. Vui lòng thử lại.',
        CONFIRM_DELETE: 'Bạn có chắc muốn xóa?',
    },
};

// Table Configuration
export const TABLE_CONFIG = {
    ITEMS_PER_PAGE: 10,
    DEFAULT_SORT: 'desc',
};

// Status Types
export const STATUS_TYPES = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info',
};
