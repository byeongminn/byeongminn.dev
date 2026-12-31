import "server-only";

import {
  collectPaginatedAPI,
  isFullBlock,
  type BlockObjectResponse,
  type RichTextItemResponse,
} from "@notionhq/client";

import { notion } from "./client";

export interface RichText {
  text: string;
  href: string | null;
  bold: boolean;
  italic: boolean;
  strikethrough: boolean;
  underline: boolean;
  code: boolean;
}

export type Block = { id: string } & (
  | { type: "paragraph"; text: RichText[]; children: Block[] }
  | { type: "heading"; level: 1 | 2 | 3; text: RichText[]; children: Block[] }
  | { type: "bulletedListItem"; text: RichText[]; children: Block[] }
  | { type: "numberedListItem"; text: RichText[]; children: Block[] }
  | {
      type: "callout";
      emoji: string | null;
      text: RichText[];
      children: Block[];
    }
  | {
      type: "table";
      hasColumnHeader: boolean;
      hasRowHeader: boolean;
      /** 행 → 셀 → 서식 있는 텍스트 */
      rows: RichText[][][];
    }
  | { type: "code"; language: string; code: string; caption: RichText[] }
  | { type: "columnList"; columns: Block[][] }
  | {
      type: "image";
      /** 노션에 올린 파일이면 약 1시간 뒤 만료되는 주소다. */
      url: string;
      caption: RichText[];
      /** id와 함께 저장 파일 이름을 만드는 데 쓴다. */
      lastEditedTime: string;
    }
  | { type: "divider" }
);

/** 캐시하지 않는 저수준 조회다. "use cache"가 있는 함수 안에서 호출한다. */
export async function fetchBlocks(parentId: string): Promise<Block[]> {
  const children = await fetchChildren(parentId);
  const blocks = await Promise.all(children.map(toBlock));
  return blocks.filter((block) => block !== null);
}

async function fetchChildren(parentId: string): Promise<BlockObjectResponse[]> {
  const children = await collectPaginatedAPI(notion.blocks.children.list, {
    block_id: parentId,
  });
  return children.filter(isFullBlock);
}

async function toBlock(block: BlockObjectResponse): Promise<Block | null> {
  const { id } = block;
  const fetchNested = () => (block.has_children ? fetchBlocks(id) : []);

  switch (block.type) {
    case "paragraph":
      return {
        id,
        type: "paragraph",
        text: toRichText(block.paragraph.rich_text),
        children: await fetchNested(),
      };
    case "heading_1":
      return {
        id,
        type: "heading",
        level: 1,
        text: toRichText(block.heading_1.rich_text),
        children: await fetchNested(),
      };
    case "heading_2":
      return {
        id,
        type: "heading",
        level: 2,
        text: toRichText(block.heading_2.rich_text),
        children: await fetchNested(),
      };
    case "heading_3":
      return {
        id,
        type: "heading",
        level: 3,
        text: toRichText(block.heading_3.rich_text),
        children: await fetchNested(),
      };
    case "bulleted_list_item":
      return {
        id,
        type: "bulletedListItem",
        text: toRichText(block.bulleted_list_item.rich_text),
        children: await fetchNested(),
      };
    case "numbered_list_item":
      return {
        id,
        type: "numberedListItem",
        text: toRichText(block.numbered_list_item.rich_text),
        children: await fetchNested(),
      };
    case "callout":
      return {
        id,
        type: "callout",
        emoji:
          block.callout.icon?.type === "emoji"
            ? block.callout.icon.emoji
            : null,
        text: toRichText(block.callout.rich_text),
        children: await fetchNested(),
      };
    case "table": {
      const rows = await fetchChildren(id);
      return {
        id,
        type: "table",
        hasColumnHeader: block.table.has_column_header,
        hasRowHeader: block.table.has_row_header,
        rows: rows.flatMap((row) =>
          row.type === "table_row" ? [row.table_row.cells.map(toRichText)] : [],
        ),
      };
    }
    case "code":
      return {
        id,
        type: "code",
        language: block.code.language,
        code: block.code.rich_text.map((item) => item.plain_text).join(""),
        caption: toRichText(block.code.caption),
      };
    case "column_list": {
      const columns = await fetchChildren(id);
      return {
        id,
        type: "columnList",
        columns: await Promise.all(
          columns.map((column) => fetchBlocks(column.id)),
        ),
      };
    }
    case "image":
      return {
        id,
        type: "image",
        url:
          block.image.type === "file"
            ? block.image.file.url
            : block.image.external.url,
        caption: toRichText(block.image.caption),
        lastEditedTime: block.last_edited_time,
      };
    case "divider":
      return { id, type: "divider" };
    default:
      console.warn(
        `지원하지 않는 노션 블록이라 건너뜁니다: ${block.type} (${id})`,
      );
      return null;
  }
}

function toRichText(items: RichTextItemResponse[]): RichText[] {
  return items.map(({ plain_text, href, annotations }) => ({
    text: plain_text,
    href,
    bold: annotations.bold,
    italic: annotations.italic,
    strikethrough: annotations.strikethrough,
    underline: annotations.underline,
    code: annotations.code,
  }));
}
