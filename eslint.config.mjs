import nextConfig from "eslint-config-next";

const eslintConfig = [
  ...nextConfig,
  {
    ignores: ["node_modules/**", "coverage/**", ".next/**", "out/**", "infra/**", ".agents/**", ".claude/**", "public/sw.js"],
  },
];

export default eslintConfig;
