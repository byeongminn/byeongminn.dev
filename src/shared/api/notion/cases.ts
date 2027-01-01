import "server-only";

import { cacheLife } from "next/cache";

import { fetchBlocks, type Block } from "./blocks";
import { queryRows } from "./data-source";
import { readMultiSelect, readSelect, readText, readTitle } from "./property";

/** 문제 해결 사례 */
export interface Case {
  id: string;
  title: string;
  summary: string;
  company: string | null;
  period: string;
  skills: string[];
}

export interface CaseDetail extends Case {
  blocks: Block[];
}

export async function getCases(): Promise<Case[]> {
  "use cache";
  cacheLife("hours");

  const rows = await queryRows("NOTION_DS_CASES", {
    properties: ["제목", "요약", "회사", "기간", "기술"],
    filter: { property: "공개", checkbox: { equals: true } },
    sorts: [{ property: "순서", direction: "ascending" }],
  });

  return rows.map((row) => ({
    id: row.id,
    title: readTitle(row, "제목"),
    summary: readText(row, "요약"),
    company: readSelect(row, "회사"),
    period: readText(row, "기간"),
    skills: readMultiSelect(row, "기술"),
  }));
}

/** 공개 목록에 없는 id(비공개, 잘못된 값)는 본문을 조회하지 않고 null을 반환한다. */
export async function getCase(id: string): Promise<CaseDetail | null> {
  "use cache";
  cacheLife("hours");

  const matched = (await getCases()).find((item) => item.id === id);
  if (!matched) return null;

  return { ...matched, blocks: await fetchBlocks(matched.id) };
}
