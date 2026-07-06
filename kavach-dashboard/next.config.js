/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    experimental: {
        serverActions: {
            bodySizeLimit: '2mb',
        },
        serverComponentsExternalPackages: ['pdfjs-dist'],
    },
    webpack: (config) => {
        config.resolve.alias.canvas = false;
        config.module.rules.push({
            test: /pdf\.mjs$/,
            type: 'javascript/auto',
        });
        return config;
    },
    images: {
        domains: ['wdfcnjhvfhabxewsnwvs.supabase.co'],
    },
}

module.exports = nextConfig
