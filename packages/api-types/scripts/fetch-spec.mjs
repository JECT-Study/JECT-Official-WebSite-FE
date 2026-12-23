import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SPEC_BASE_URL = process.env.SPEC_BASE_URL ?? "https://dev.api.ject.kr";

const GROUPS = [
  { name: "core", group: "Core API" },
  { name: "admin", group: "Admin API" },
];

const EXAMPLE_TIMESTAMP = "2026-01-01T00:00:00";

const specsDir = resolve(dirname(fileURLToPath(import.meta.url)), "../specs");

await mkdir(specsDir, { recursive: true });

for (const { name, group } of GROUPS) {
  const url = `${SPEC_BASE_URL}/v3/api-docs/${encodeURIComponent(group)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${group} 스펙을 받지 못했습니다 (${response.status}): ${url}`);
  }

  // 생성할 때마다 달라지는 예시의 timestamp를 고정해 동일한 스펙에서 diff가 발생하지 않도록 한다.
  const spec = JSON.parse(await response.text(), (key, value) =>
    key === "timestamp" && /^\d{4}-\d{2}-\d{2}T/.test(value) ? EXAMPLE_TIMESTAMP : value
  );

  // 서버 응답의 키 순서와 무관하게 diff가 일정하도록 고정된 형식으로 저장한다.
  await writeFile(resolve(specsDir, `${name}.json`), `${JSON.stringify(spec, null, 2)}\n`);

  process.stdout.write(`${name}.json 갱신\n`);
}
