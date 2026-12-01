// ============ 可选 PAM 目录加载器（预留，当前未接入界面）============
// 背景：VDA Automotive SPICE PAM 的 BP（基础实践）/WP（工作产品）目录受版权保护，
// 本开源仓库不分发、不转录该目录。
//
// 【状态】本模块会把 src/core/aspice/pam-catalog.local.json 合并进 ASPICE_PROCESSES_* 常量，
// 但过程页的数据源是服务端库表 aspice_processes（见 ProcessTab），合并结果当前没有任何界面消费，
// 属于预留接线。**文档中不要承诺"前端自备目录"**：对外口径统一为服务端导入
// （PAM_CATALOG_PATH 或首次建库时的 server/data/pam-catalog.json）。
// 若要正式启用，需把合并结果接到界面数据源，并同步 README / docs/aspice-model*。
//
// 文件格式：
// {
//   "source": "VDA PAM 4.0（客户授权副本）",
//   "version": "4.0",
//   "processes": {
//     "SWE.1": {
//       "bps": [{ "id": "BP1", "name": "...", "desc": "..." }],
//       "wps": [{ "id": "17-00", "name": "...", "desc": "..." }]
//     }
//   }
// }

import type { AspiceBP, AspiceWP } from '../types';

export interface PamCatalog {
  source?: string;
  version?: string;
  processes: Record<string, { bps?: AspiceBP[]; wps?: AspiceWP[] }>;
}

type ProcessLike = { code: string; bps: AspiceBP[]; wps: AspiceWP[] };

const modules = import.meta.glob('./pam-catalog.local.json', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const hasCatalog = Object.keys(modules).length > 0;
let catalog: PamCatalog | null = null;

if (hasCatalog) {
  try {
    catalog = JSON.parse(Object.values(modules)[0]) as PamCatalog;
  } catch (e) {
    console.warn('[pamCatalog] pam-catalog.local.json 解析失败，按未导入处理', e);
    catalog = null;
  }
}

/** 是否已导入本地 PAM 目录（界面据此提示/隐藏 BP 面板） */
export const PAM_CATALOG_LOADED = !!catalog;
/** 目录来源说明，用于界面标注 */
export const PAM_CATALOG_SOURCE = catalog?.source || '';

/** 用本地目录补全过程的 bps/wps；未导入时原样返回 */
export function withPamCatalog<T extends ProcessLike>(list: T[]): T[] {
  if (!catalog) return list;
  return list.map((p) => {
    const hit = catalog!.processes?.[p.code];
    if (!hit) return p;
    return { ...p, bps: hit.bps || [], wps: hit.wps || [] };
  });
}
