import "server-only";

import {
  collectPaginatedAPI,
  isFullPage,
  type PageObjectResponse,
  type QueryDataSourceParameters,
} from "@notionhq/client";

import { notion } from "./client";

type DataSourceEnv =
  | "NOTION_DS_PROFILE"
  | "NOTION_DS_PROJECTS"
  | "NOTION_DS_EXPERIENCES"
  | "NOTION_DS_CAREER"
  | "NOTION_DS_SKILLS";

type QueryRowsOptions = Pick<QueryDataSourceParameters, "filter" | "sorts"> & {
  /** 읽을 속성 이름. API가 기본으로는 제목만 주므로 쓰는 속성을 모두 적는다. */
  properties: string[];
};

export async function queryRows(
  env: DataSourceEnv,
  { properties, ...query }: QueryRowsOptions,
): Promise<PageObjectResponse[]> {
  const dataSourceId = process.env[env]?.trim();
  if (!dataSourceId) {
    throw new Error(`환경 변수 ${env}가 없습니다.`);
  }

  const rows = await collectPaginatedAPI(notion.dataSources.query, {
    data_source_id: dataSourceId,
    filter_properties: properties,
    ...query,
  });

  return rows.filter(isFullPage);
}
