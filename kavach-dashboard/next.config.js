/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    experimental: {
        serverActions: {
            bodySizeLimit: '2mb',
        },
    },
    images: {
        domains: ['ikgkjrewowhpomohrory.supabase.co'],
    },
}

module.exports = nextConfig
