module.exports = {
  apps: [
    {
      name: 'icetea-backend',
      script: './index.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
        // Comma-separated list, e.g. "https://example.com,https://www.example.com"
        // If empty, backend will allow all origins (recommended when using same-origin /api).
        CORS_ORIGINS: '',
        DB_HOST: 'localhost',
        DB_USER: 'root',
        DB_PASSWORD: '123456',
        DB_NAME: 'myapp'
      }
    }
  ]
};
