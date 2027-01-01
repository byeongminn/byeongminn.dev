import "server-only";

import type { PageObjectResponse } from "@notionhq/client";

type Property = PageObjectResponse["properties"][string];
type PropertyType = Property["type"];

/** 노션에서 속성 이름이나 타입이 바뀌면 빈 값을 보여주지 않고 오류를 낸다. */
function readProperty<T extends PropertyType>(
  page: PageObjectResponse,
  name: string,
  type: T,
): Extract<Property, { type: T }> {
  const property = page.properties[name];
  if (property?.type !== type) {
    throw new Error(
      `노션 속성 "${name}"의 타입이 ${type}이어야 하는데 ${property?.type ?? "없음"}입니다. (page: ${page.id})`,
    );
  }
  return property as Extract<Property, { type: T }>;
}

export function readTitle(page: PageObjectResponse, name: string): string {
  return readProperty(page, name, "title")
    .title.map((item) => item.plain_text)
    .join("");
}

export function readText(page: PageObjectResponse, name: string): string {
  return readProperty(page, name, "rich_text")
    .rich_text.map((item) => item.plain_text)
    .join("");
}

export function readSelect(
  page: PageObjectResponse,
  name: string,
): string | null {
  return readProperty(page, name, "select").select?.name ?? null;
}

export function readMultiSelect(
  page: PageObjectResponse,
  name: string,
): string[] {
  return readProperty(page, name, "multi_select").multi_select.map(
    (option) => option.name,
  );
}

export function readUrl(page: PageObjectResponse, name: string): string | null {
  return readProperty(page, name, "url").url;
}

export function readEmail(
  page: PageObjectResponse,
  name: string,
): string | null {
  return readProperty(page, name, "email").email;
}
