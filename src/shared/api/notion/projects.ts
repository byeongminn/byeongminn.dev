import "server-only";

import { cacheLife } from "next/cache";

import { fetchBlocks, type Block } from "./blocks";
import { queryRows } from "./data-source";
import { readMultiSelect, readSelect, readText, readTitle } from "./property";

export interface Project {
  id: string;
  title: string;
  summary: string;
  company: string | null;
  period: string;
  skills: string[];
}

export interface ProjectDetail extends Project {
  blocks: Block[];
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");

  const rows = await queryRows("NOTION_DS_PROJECTS", {
    properties: ["프로젝트", "요약", "회사", "기간", "기술"],
    filter: { property: "공개", checkbox: { equals: true } },
    sorts: [{ property: "순서", direction: "ascending" }],
  });

  return rows.map((row) => ({
    id: row.id,
    title: readTitle(row, "프로젝트"),
    summary: readText(row, "요약"),
    company: readSelect(row, "회사"),
    period: readText(row, "기간"),
    skills: readMultiSelect(row, "기술"),
  }));
}

/** 공개 목록에 없는 id(비공개, 잘못된 값)는 본문을 조회하지 않고 null을 반환한다. */
export async function getProject(id: string): Promise<ProjectDetail | null> {
  "use cache";
  cacheLife("hours");

  const project = (await getProjects()).find((item) => item.id === id);
  if (!project) return null;

  return { ...project, blocks: await fetchBlocks(project.id) };
}
