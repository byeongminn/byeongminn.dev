import "server-only";

import { cacheLife } from "next/cache";

import { queryRows } from "./data-source";
import { readEmail, readText, readTitle, readUrl } from "./property";

export interface Profile {
  name: string;
  tagline: string;
  introduction: string;
  email: string | null;
  githubUrl: string | null;
}

export async function getProfile(): Promise<Profile> {
  "use cache";
  cacheLife("hours");

  const [row] = await queryRows("NOTION_DS_PROFILE", {
    properties: ["이름", "한 줄 소개", "소개", "이메일", "GitHub"],
  });
  if (!row) {
    throw new Error("노션 프로필 DB에 행이 없습니다.");
  }

  return {
    name: readTitle(row, "이름"),
    tagline: readText(row, "한 줄 소개"),
    introduction: readText(row, "소개"),
    email: readEmail(row, "이메일"),
    githubUrl: readUrl(row, "GitHub"),
  };
}
