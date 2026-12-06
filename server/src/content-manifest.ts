// 第 61 批 U-555：叙事内容编译产物的运行时入口——内容池（事件/
// 地点/法宝/NPC…）已由 U-565 抽成静态 JSON，本模块把「编译成
// 一份带版本的静态清单」这一步补齐：scripts/contentbuild.ts 把
// content/ 下全部 JSON 编译成 compiled-manifest.json（逐文件条
// 数 + 内容哈希 + 版本号），服务端启动时只核对清单在位、版本
// 可读，并把版本号下发给客户端（respond.contentVersion）——
// 服务端只做判定与存档、前端只负责渲染，内容改动走「改 JSON
// + 重编译清单」，不改代码。哈希与磁盘的逐项对账在
// contentbuild.ts --check 与 batch61test 里跑（运行时不重复读
// 盘，避免每次动作都付一遍 IO）。

import manifestJson from "./content/compiled-manifest.json" with { type: "json" };

export interface ContentManifestFile { file: string; rows: number; hash: string }
export interface ContentManifest { version: string; files: ContentManifestFile[] }

export const CONTENT_MANIFEST: ContentManifest = manifestJson as ContentManifest;

if (!CONTENT_MANIFEST.version || !Array.isArray(CONTENT_MANIFEST.files) || CONTENT_MANIFEST.files.length === 0) {
  throw new Error("content manifest missing or empty — run scripts/contentbuild.ts");
}

/** 当前内容编译版本号（respond 下发、设置页关于栏展示）。 */
export const CONTENT_VERSION: string = CONTENT_MANIFEST.version;

/** 清单登记的文件总数（dict 对账用）。 */
export const CONTENT_FILE_COUNT: number = CONTENT_MANIFEST.files.length;
