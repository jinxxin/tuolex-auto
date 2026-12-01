import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import type { TFunction } from 'i18next';
import type { FsHazard } from '../types';
import { SEVERITY_OPTIONS, EXPOSURE_OPTIONS, CONTROLLABILITY_OPTIONS } from './data';

// ============ HARA 工作表导出（Excel：数据页 + 定级说明页 + 参数定义页） ============
// 审计：EXPORT 动作在页面调用方落库（writeAudit 由 core/audit 提供，页面层封装）

export interface HaraExportCtx {
  projectId: number;
  projectName: string;
  rows: FsHazard[];
  actor: { id: number; username: string };
  t: TFunction;
}

export async function exportHaraSheet(ctx: HaraExportCtx): Promise<void> {
  const { projectId, projectName, rows, actor, t } = ctx;
  const { writeAudit } = await import('../audit');

  // ---- Sheet 1：HARA 数据 ----
  const header = ['编号', '危害事件', '车辆级危害', '运行场景', 'S', 'E', 'C', 'ASIL', '人工覆写', '覆写原因', '定级理由', '状态', '更新时间'];
  const body = rows.map((i) => [
    i.hazId, i.title, i.vehicleLevelHazard, i.situation,
    i.severity, i.exposure, i.controllability, i.asil,
    i.asilManual ? '是' : '', i.asilManualReason ?? '', i.rationale ?? '',
    i.status === 'confirmed' ? '已确认' : i.status === 'superseded' ? '已作废' : '草稿',
    dayjs(i.updatedAt || Date.now()).format('YYYY-MM-DD HH:mm'),
  ]);
  const ws = XLSX.utils.aoa_to_sheet([header, ...body]);
  ws['!cols'] = [{ wch: 10 }, { wch: 34 }, { wch: 22 }, { wch: 30 }, { wch: 5 }, { wch: 5 }, { wch: 5 }, { wch: 8 }, { wch: 9 }, { wch: 20 }, { wch: 40 }, { wch: 8 }, { wch: 16 }];

  // ---- Sheet 2：定级规则说明（仅文字口径，不铺 S×E×C 组合矩阵）----
  const rules: (string | number)[][] = [
    ['ASIL 定级规则（方法论口径｜工具辅助，不复刻标准表格）'],
    [],
    ['1. 短路规则', 'S0、E0、C0 任一为 0 级时结果直接为 QM，不再进入组合判定。'],
    ['2. 组合判定', 'S1–S3、E1–E4、C1–C3 逐项组合，按平台内置方法论口径给出 ASIL。'],
    ['3. 保守原则', '参数判断有疑时取更高等级；ASIL 属 Safety Goal 层，不落在部件。'],
    ['4. 人工覆写', '低概率情境等特殊论证可人工覆写，须填写覆写原因并留审计痕迹。'],
    ['5. 结果位置', '每个危害事件的 S/E/C 与判定结果见「HARA」页对应行。'],
    [],
    ['本页仅为规则说明；判定结果以逐条记录与工程确认为准。'],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(rules);
  ws2['!cols'] = [{ wch: 14 }, { wch: 96 }];

  // ---- Sheet 3：参数定义 ----
  const defs: (string | number)[][] = [
    ['Severity S0-S3（伤害严重度）', '等级', '含义'],
    ...SEVERITY_OPTIONS.map((o) => ['', o.value, o.zh]),
    [], ['Exposure E0-E4（场景暴露频率——非故障频率）', '等级', '含义'],
    ...EXPOSURE_OPTIONS.map((o) => ['', o.value, o.zh]),
    [], ['Controllability C0-C3（驾驶员平均可控性）', '等级', '含义'],
    ...CONTROLLABILITY_OPTIONS.map((o) => ['', o.value, o.zh]),
    [], ['说明'], ['HARA 不考虑 item 内部安全机制；保守定级（有疑取高）；ASIL 属 Safety Goal 不在部件。'],
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(defs);
  ws3['!cols'] = [{ wch: 36 }, { wch: 8 }, { wch: 60 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'HARA');
  XLSX.utils.book_append_sheet(wb, ws2, 'ASIL 定级对照');
  XLSX.utils.book_append_sheet(wb, ws3, '参数定义');
  XLSX.writeFile(wb, `HARA_${projectName}_${dayjs().format('YYYYMMDD')}.xlsx`);

  await writeAudit({
    userId: actor.id, username: actor.username, action: 'EXPORT',
    entityType: 'fs_hazards', entityId: projectId,
    summary: t('haraPage.exportAudit', { name: projectName, n: rows.length }),
    before: null, after: null,
  });
}
