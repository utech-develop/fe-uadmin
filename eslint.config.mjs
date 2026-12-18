import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import boundaries from "eslint-plugin-boundaries";

/**
 * Architecture rules (see docs/adding-a-feature.md):
 * - app/       may use features (through their index.ts), layouts, shared
 * - features/* may use their own files and shared; never another feature
 * - layouts/   may use shared
 * - shared/    may use only shared
 * - mock-data/ sample data used while there is no backend; imports nothing from the app
 */
const architecture = {
  files: ["src/**/*.{ts,tsx}"],
  plugins: { boundaries },
  settings: {
    "boundaries/include": ["src/**/*"],
    "boundaries/elements": [
      { type: "app", pattern: "src/app" },
      { type: "feature", pattern: "src/features/*", capture: ["feature"] },
      { type: "layouts", pattern: "src/layouts" },
      { type: "shared", pattern: "src/shared" },
      { type: "locales", pattern: "src/locales" },
      { type: "mock-data", pattern: "src/mock-data" },
    ],
    "boundaries/files": [
      // Next.js entry files that live directly in src/ behave like app/.
      { pattern: "src/{proxy,instrumentation}.ts", category: "entry" },
    ],
  },
  rules: {
    "boundaries/dependencies": [
      "error",
      {
        default: "disallow",
        message:
          "{{ from.element.types.[0] }} {{ from.element.captured.feature }} must not import {{ to.element.types.[0] }} {{ to.element.captured.feature }}. Features talk only to shared/ and mock-data/; see docs/adding-a-feature.md.",
        policies: [
          // Packages and Node built-ins are not governed here.
          { allow: { to: { module: { origin: ["external", "core"] } } } },
          {
            from: { element: { type: "app" } },
            allow: [
              { to: { element: { type: "feature", fileInternalPath: "index.ts" } } },
              { to: { element: { types: ["layouts", "shared", "locales", "mock-data"] } } },
            ],
          },
          {
            from: { element: { type: "feature" } },
            allow: [
              { to: { element: { type: "feature", captured: { feature: "{{ from.element.captured.feature }}" } } } },
              { to: { element: { types: ["shared", "locales", "mock-data"] } } },
            ],
          },
          {
            from: { file: { categories: "entry" } },
            allow: { to: { element: { type: "shared" } } },
          },
          {
            from: { element: { type: "layouts" } },
            allow: { to: { element: { types: ["layouts", "shared", "locales"] } } },
          },
          {
            from: { element: { type: "shared" } },
            allow: { to: { element: { types: ["shared", "locales", "mock-data"] } } },
          },
          { from: { element: { type: "mock-data" } }, allow: { to: { element: { type: "mock-data" } } } },
        ],
      },
    ],
  },
};

/**
 * Project rules that would otherwise live only in docs. Each message says
 * what to use instead. Later blocks replace a rule's options for the files
 * they match, so allow-lists repeat the parts that still apply.
 */
const STORAGE_MESSAGE =
  "Không lưu token hay dữ liệu cá nhân trong Web Storage. Phiên nằm trong cookie httpOnly; dữ liệu server để TanStack Query giữ.";
const restrictedStorageGlobals = [
  { name: "localStorage", message: STORAGE_MESSAGE },
  { name: "sessionStorage", message: STORAGE_MESSAGE },
];
const restrictedStorageProperties = [
  { object: "window", property: "localStorage", message: STORAGE_MESSAGE },
  { object: "window", property: "sessionStorage", message: STORAGE_MESSAGE },
];

const projectRules = [
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-globals": [
        "error",
        ...restrictedStorageGlobals,
        {
          name: "fetch",
          message: "Gọi API qua `api` (@/shared/api/client) trong api/ của feature, không gọi fetch trực tiếp.",
        },
      ],
      "no-restricted-properties": [
        "error",
        ...restrictedStorageProperties,
        {
          object: "process",
          property: "env",
          message:
            "Đọc biến môi trường qua getServerEnv() (@/shared/config/env.server); truyền cấu hình công khai từ server qua props.",
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "MemberExpression[property.name=/^NEXT_PUBLIC_/]",
          message:
            "Không dùng NEXT_PUBLIC_*: giá trị bị gắn cứng lúc build. Truyền cấu hình công khai từ server qua props.",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/link",
              message: "Dùng Link từ @/shared/i18n/navigation để giữ ngôn ngữ trên URL.",
            },
            {
              name: "next/navigation",
              importNames: ["useRouter", "redirect", "permanentRedirect"],
              message: "Dùng useRouter/redirect từ @/shared/i18n/navigation để giữ ngôn ngữ trên URL.",
            },
          ],
        },
      ],
    },
  },
  {
    // ADR 0009: the browser client and the server transport are the only places that may call fetch.
    files: ["src/shared/api/client.ts", "src/shared/api/backend.server.ts"],
    rules: { "no-restricted-globals": ["error", ...restrictedStorageGlobals] },
  },
  {
    // The only places that read the environment directly.
    files: ["src/shared/config/**", "src/proxy.ts", "src/instrumentation.ts"],
    rules: { "no-restricted-properties": ["error", ...restrictedStorageProperties] },
  },
  {
    files: ["src/shared/i18n/**"],
    rules: { "no-restricted-imports": "off" },
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  architecture,
  ...projectRules,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
    },
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Runtime files an editor extension drops here; git-ignored, not project code.
    ".github/modernize/**",
  ]),
]);

export default eslintConfig;
