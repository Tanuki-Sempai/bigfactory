import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      // Ajoute ceci pour accepter TOUTES les images HTTPS
      {
        protocol: 'https',
        hostname: '**',
      },
      // Et aussi HTTP pour développement
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;