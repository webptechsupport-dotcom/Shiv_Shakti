module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: ".",
  testRegex: ".*\\.spec\\.ts$",
  moduleFileExtensions: ["js", "json", "ts"],
  moduleNameMapper: {
    "^@shiv-shakti/types$": "<rootDir>/../../packages/types/src/index.ts",
    "^@shiv-shakti/validation$": "<rootDir>/../../packages/validation/src/index.ts",
    "^@shiv-shakti/config$": "<rootDir>/../../packages/config/src/index.ts",
  },
};
