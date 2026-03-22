// module.exports = {
//   turbopack: {
//     rules: {
//       "*.svg": {
//         loaders: ["@svgr/webpack"],
//         as: "*.js",
//       },
//     },
//   },
// };

import type { NextConfig } from "next";
import type { RuleSetRule } from "webpack";

const nextConfig: NextConfig = {
  webpack(config) {
    // Correctly type 'rule'
    const fileLoaderRule = (config.module.rules as RuleSetRule[]).find((rule: RuleSetRule) => {
      return typeof rule !== "string" && rule.test instanceof RegExp && rule.test.test(".svg");
    });

    if (fileLoaderRule) {
      (fileLoaderRule as RuleSetRule).exclude = /\.svg$/;
    }

    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    });

    return config;
  },

  async headers() {
    const isProd = process.env.NODE_ENV === 'production';
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), payment=()",
          },
           // IMPORTANT: Avoid sending   on localhost
          ...(isProd
            ? [{
                key: 'Strict-Transport-Security',
                value: 'max-age=31536000; includeSubDomains; preload',
              }]
            : [{
                key: 'Strict-Transport-Security',
                value: 'max-age=86400',
          }]),
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/",
        destination: "/login",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
