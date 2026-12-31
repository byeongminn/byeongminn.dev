import "server-only";

import { cacheLife } from "next/cache";

import { queryRows } from "./data-source";
import { readText, readTitle } from "./property";

export interface SkillGroup {
  id: string;
  category: string;
  items: string;
}

export async function getSkills(): Promise<SkillGroup[]> {
  "use cache";
  cacheLife("hours");

  const rows = await queryRows("NOTION_DS_SKILLS", {
    properties: ["분류", "항목"],
    sorts: [{ property: "순서", direction: "ascending" }],
  });

  return rows.map((row) => ({
    id: row.id,
    category: readTitle(row, "분류"),
    items: readText(row, "항목"),
  }));
}
