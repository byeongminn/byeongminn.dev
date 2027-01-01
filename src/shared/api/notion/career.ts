import "server-only";

import { cacheLife } from "next/cache";

import { queryRows } from "./data-source";
import { readText, readTitle } from "./property";

export interface CareerItem {
  id: string;
  company: string;
  companyDescription: string;
  role: string;
  period: string;
  responsibilities: string[];
  skills: string;
}

export async function getCareer(): Promise<CareerItem[]> {
  "use cache";
  cacheLife("hours");

  const rows = await queryRows("NOTION_DS_CAREER", {
    properties: ["회사", "회사 설명", "역할", "기간", "담당 업무", "주요 기술"],
    sorts: [{ property: "순서", direction: "ascending" }],
  });

  return rows.map((row) => ({
    id: row.id,
    company: readTitle(row, "회사"),
    companyDescription: readText(row, "회사 설명"),
    role: readText(row, "역할"),
    period: readText(row, "기간"),
    // 노션에서 한 줄에 하나씩 적는다.
    responsibilities: readText(row, "담당 업무")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    skills: readText(row, "주요 기술"),
  }));
}
