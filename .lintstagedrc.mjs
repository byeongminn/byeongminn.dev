// 스테이징된 파일에 package.json scripts(format:fix, lint:fix)만 실행한다. 도구 직접 호출 금지.

/** @param {string} script */
const run = (script) => (files) =>
  `pnpm run ${script} ${files.map((file) => `"${file}"`).join(" ")}`;

const config = {
  "*.{ts,tsx,js,jsx,mjs,cjs}": [run("format:fix"), run("lint:fix")],
  "*.{json,css,scss,md,yml,yaml}": [run("format:fix")],
};

export default config;
