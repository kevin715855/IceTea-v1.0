import React from 'react';

function NotFoundPage() {
    return (
        <div className="text-center p-10 mt-10">
            <h1 className="text-6xl font-bold text-red-500">404</h1>
            <p className="text-2xl mt-4">Trang bạn tìm kiếm không tồn tại.</p>
            <a href="/" className="text-blue-500 hover:underline mt-4 inline-block">Quay về trang chủ</a>
        </div>
    );
}
export default NotFoundPage;