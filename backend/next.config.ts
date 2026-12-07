import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El backend vive dentro del repo Expo, que también tiene su lockfile:
  // se fija la raíz para que Turbopack no la infiera desde el proyecto padre.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
