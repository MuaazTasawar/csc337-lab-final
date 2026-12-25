import type { Config } from "jest";
import nextJest from "next/jest.js";

const config: Config = {
  testEnvironment: "jsdom",
  reporters: [["default", { summaryThreshold: 0 }]],
  verbose: true,
  testMatch: ["<rootDir>/tests/unit/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/tests/unit/setup.ts"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  modulePathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/backend/"],
};

export default nextJest({ dir: "./" })(config);
