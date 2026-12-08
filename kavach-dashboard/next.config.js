const { withSentryConfig } = require('@sentry/nextjs')

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    experimental: {
        externalDir: true,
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

// No-ops entirely (no source map upload, no build-time behavior change)
// until a real Sentry project + auth token exist -- SENTRY_DSN alone only
// controls runtime error capture, wired in instrumentation(-client).ts.
module.exports = withSentryConfig(nextConfig, {
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
    authToken: process.env.SENTRY_AUTH_TOKEN,
    silent: true,
    sourcemaps: {
        disable: !process.env.SENTRY_AUTH_TOKEN,
    },
    treeshake: { removeDebugLogging: true },
})
