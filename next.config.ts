import type { NextConfig } from "next";

// Cache Components (partial prerendering) is deliberately left off. With it
// on, /p/[id] streams a prerendered shell with status 200 before the paste is
// looked up, so an expired or missing paste could not return a real 404.
const nextConfig: NextConfig = {};

export default nextConfig;
