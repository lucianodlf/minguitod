import nextConfig from "eslint-config-next";

const eslintConfig = [
  ...nextConfig,
  {
    ignores: ["node_modules/**", "coverage/**", ".next/**"],
  },
];

export default eslintConfig;
