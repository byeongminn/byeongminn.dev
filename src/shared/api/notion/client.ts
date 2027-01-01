import "server-only";

import { Client } from "@notionhq/client";

export const notion = new Client({
  auth: process.env.NOTION_TOKEN,
  notionVersion: "2026-12-01",
  // 빌드 때 여러 페이지를 함께 조회하면 요청 한도(429)에 걸릴 수 있어 재시도를 늘린다.
  retry: { maxRetries: 5 },
});
