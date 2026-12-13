/** @type {import('next').NextConfig} */
const nextConfig = {
  // Permite que você acesse o servidor pelo IP da sua rede local
  allowedDevOrigins: ['192.168.100.13', 'localhost'],

  // Permite carregar imagens externas do Cloudinary no componente <Image />
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;