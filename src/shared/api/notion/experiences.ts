import "server-only";

import { cacheLife } from "next/cache";

import { queryRows } from "./data-source";
import { readSelect, readText, readTitle } from "./property";

export interface Experience {
  id: string;
  title: string;
  description: string;
  company: string | null;
}

export async function getExperiences(): Promise<Experience[]> {
  "use cache";
  cacheLife("hours");

  const rows = await queryRows("NOTION_DS_EXPERIENCES", {
    properties: ["경험", "설명", "회사"],
    filter: { property: "공개", checkbox: { equals: true } },
    sorts: [{ property: "순서", direction: "ascending" }],
  });

  return rows.map((row) => ({
    id: row.id,
    title: readTitle(row, "경험"),
    description: readText(row, "설명"),
    company: readSelect(row, "회사"),
  }));
}
