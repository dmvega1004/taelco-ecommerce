import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Direcciones que cambiaron: 308 para que buscadores y enlaces guardados pasen a la nueva
  async redirects() {
    return [
      {
        source: '/servicios/mantenimiento-electromecanico',
        destination: '/servicios/motobombas-y-tableros-electricos',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mlahqkrvymjoqmqlsrmj.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;