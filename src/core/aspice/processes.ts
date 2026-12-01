import type { AspiceProcess } from '../types';
import { withPamCatalog } from './pamCatalog';

// ============ A-SPICE 过程参考模型（PRM）种子数据 ============
// 说明：本文件仅包含过程骨架（编号、名称、分组、过程目的摘要），不含任何标准原文。
// BP（基础实践）/WP（工作产品）目录属于 VDA QMC 的受版权文档，本仓库不提供、不转录：
//   客户在持有 VDA PAM 授权后，把自有目录交给服务端导入（PAM_CATALOG_PATH 或首次建库时的
//   server/data/pam-catalog.json）；未提供时 BP/WP 计数为 0，界面提示"未导入 PAM 目录"。
//   注：pamCatalog.ts 的构建期合并属预留接线（过程页数据源为服务端库表），对外不作为能力承诺。
// 商标：Automotive SPICE® 是德国汽车工业协会质量管理中心（VDA QMC）的注册商标，本项目与其无隶属或背书关系。
// 结构：3.1 全部 32 过程；4.0 新增/语义变更的过程以 stdVersion='4.0' 单独存储，可切换。

type P = Omit<AspiceProcess, 'id' | 'active'> & { active?: boolean };

export const ASPICE_PROCESSES_31: P[] = withPamCatalog([
  // ============ SYS 系统级 ============
  {
    code: 'SYS.1', name: 'Requirements Elicitation', nameZh: '需求挖掘', groupCode: 'SYS', stdVersion: '3.1',
    purpose: '收集、挖掘并跟踪利益相关方的需求与期望，建立用户/系统需求基线，作为系统开发与验证的输入。',
    bps: [],
    wps: [],
  },
  {
    code: 'SYS.2', name: 'System Requirements Analysis', nameZh: '系统需求分析', groupCode: 'SYS', stdVersion: '3.1',
    purpose: '将利益相关方需求转换为技术系统需求集，确保需求可验证、可实现并建立双向可追溯性。',
    bps: [],
    wps: [],
  },
  {
    code: 'SYS.3', name: 'System Architectural Design', nameZh: '系统架构设计', groupCode: 'SYS', stdVersion: '3.1',
    purpose: '建立系统架构，将系统需求分配到系统元素（硬件/软件/机械/人机接口），定义接口与交互。',
    bps: [],
    wps: [],
  },
  {
    code: 'SYS.4', name: 'System Integration and Integration Test', nameZh: '系统集成与集成测试', groupCode: 'SYS', stdVersion: '3.1',
    purpose: '按集成策略将系统元素集成为完整系统，验证系统元素间的交互是否满足架构设计与系统需求。',
    bps: [],
    wps: [],
  },
  {
    code: 'SYS.5', name: 'System Qualification Test', nameZh: '系统合格性测试', groupCode: 'SYS', stdVersion: '3.1',
    purpose: '在目标/模拟环境中验证完整系统满足系统需求，提供系统合格性证据。',
    bps: [],
    wps: [],
  },

  // ============ SWE 软件级 ============
  {
    code: 'SWE.1', name: 'Software Requirements Analysis', nameZh: '软件需求分析', groupCode: 'SWE', stdVersion: '3.1',
    purpose: '将系统需求中分配给软件的部分转换为软件需求集，确保可验证、可实现并建立双向可追溯性。',
    bps: [],
    wps: [],
  },
  {
    code: 'SWE.2', name: 'Software Architectural Design', nameZh: '软件架构设计', groupCode: 'SWE', stdVersion: '3.1',
    purpose: '建立软件架构，将软件需求分配到软件元素，定义接口与交互，支持可测试性与可维护性。',
    bps: [],
    wps: [],
  },
  {
    code: 'SWE.3', name: 'Software Detailed Design and Unit Construction', nameZh: '软件详细设计与单元构建', groupCode: 'SWE', stdVersion: '3.1',
    purpose: '细化软件架构到软件单元级别，完成单元详细设计并实现（编码），建立单元级追溯。',
    bps: [],
    wps: [],
  },
  {
    code: 'SWE.4', name: 'Software Unit Verification', nameZh: '软件单元验证', groupCode: 'SWE', stdVersion: '3.1',
    purpose: '验证软件单元满足详细设计与需求，包括单元测试与静态验证，提供单元级质量证据。',
    bps: [],
    wps: [],
  },
  {
    code: 'SWE.5', name: 'Software Integration and Integration Test', nameZh: '软件集成与集成测试', groupCode: 'SWE', stdVersion: '3.1',
    purpose: '按集成策略将软件单元集成为软件组件/完整软件，验证元素间交互满足架构设计。',
    bps: [],
    wps: [],
  },
  {
    code: 'SWE.6', name: 'Software Qualification Test', nameZh: '软件合格性测试', groupCode: 'SWE', stdVersion: '3.1',
    purpose: '在目标/模拟环境中验证完整软件满足软件需求，提供软件合格性证据。',
    bps: [],
    wps: [],
  },

  // ============ SUP 支持级 ============
  {
    code: 'SUP.1', name: 'Quality Assurance', nameZh: '质量保证', groupCode: 'SUP', stdVersion: '3.1',
    purpose: '提供独立的质量保证，确保工作产品与过程符合既定计划与要求，及时识别并报告偏差。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.2', name: 'Verification', nameZh: '验证', groupCode: 'SUP', stdVersion: '3.1',
    purpose: '提供独立验证，确认工作产品满足其指定要求（评审/测试/分析等方式）。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.4', name: 'Joint Review', nameZh: '联合评审', groupCode: 'SUP', stdVersion: '3.1',
    purpose: '在项目各阶段开展联合评审，确保利益相关方对工作产品的共识，识别并解决分歧。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.5', name: 'Risk Management', nameZh: '风险管理', groupCode: 'SUP', stdVersion: '3.1',
    purpose: '持续识别、分析、评估、应对与监控项目/技术风险（过程级风险管理）。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.7', name: 'Configuration Management', nameZh: '配置管理', groupCode: 'SUP', stdVersion: '3.1',
    purpose: '建立并维护配置项及其版本的完整性，支持基线管理与变更受控（3.1 语义）。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.8', name: 'Problem Resolution Management', nameZh: '问题解决管理', groupCode: 'SUP', stdVersion: '3.1',
    purpose: '确保问题被识别、分析、管理并控制到解决（3.1 语义：问题管理）。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.9', name: 'Change Request Management', nameZh: '变更请求管理', groupCode: 'SUP', stdVersion: '3.1',
    purpose: '确保变更请求被识别、分析、评审、批准并受控实施（3.1 语义：变更管理）。',
    bps: [],
    wps: [],
  },

  // ============ MAN 管理级 ============
  {
    code: 'MAN.3', name: 'Project Management', nameZh: '项目管理', groupCode: 'MAN', stdVersion: '3.1',
    purpose: '计划、监控并控制项目活动与资源，达成项目目标并满足客户/组织要求。',
    bps: [],
    wps: [],
  },
  {
    code: 'MAN.5', name: 'Risk Management', nameZh: '风险管理（项目级）', groupCode: 'MAN', stdVersion: '3.1',
    purpose: '持续识别、分析、评估、应对并监控项目风险（项目级风险登记与管理）。',
    bps: [],
    wps: [],
  },
  {
    code: 'MAN.6', name: 'Measurement', nameZh: '度量', groupCode: 'MAN', stdVersion: '3.1',
    purpose: '定义并采集过程与产品度量数据，支持项目管理决策与过程改进。',
    bps: [],
    wps: [],
  },

  // ============ ACQ 采购级（3.1 常用子集）============
  {
    code: 'ACQ.2', name: 'Supplier Selection', nameZh: '供应商选择', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '评估并选择满足技术、质量与交付要求的供应商。',
    bps: [],
    wps: [],
  },
  {
    code: 'ACQ.3', name: 'Contract Agreement', nameZh: '合同协议', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '与供应商达成包含技术要求、质量要求与验收准则的合同协议。',
    bps: [],
    wps: [],
  },
  {
    code: 'ACQ.4', name: 'Supplier Monitoring', nameZh: '供应商监控', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '监控供应商绩效与过程能力，确保符合合同与质量要求。',
    bps: [],
    wps: [],
  },
  {
    code: 'ACQ.11', name: 'Technical Requirements', nameZh: '技术需求', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '定义并维护采购项目的技术需求（工程与技术层面）。',
    bps: [],
    wps: [],
  },
  {
    code: 'ACQ.12', name: 'Legal and Administrative Requirements', nameZh: '法律与行政需求', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '定义并维护采购的法律与行政要求（合规/许可/出口管制等）。',
    bps: [],
    wps: [],
  },
  {
    code: 'ACQ.13', name: 'Project Requirements', nameZh: '项目需求', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '定义并维护采购项目的项目级需求（进度/资源/成本/质量）。',
    bps: [],
    wps: [],
  },
  {
    code: 'ACQ.14', name: 'Request for Proposals', nameZh: '需求申请（RFP）', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '向潜在供应商发布包含技术/项目/法律需求的招标请求（RFP）。',
    bps: [],
    wps: [],
  },
  {
    code: 'ACQ.15', name: 'Supplier Qualification', nameZh: '供应商资质', groupCode: 'ACQ', stdVersion: '3.1',
    purpose: '评估供应商的质量管理体系与过程能力（如 ASPICE 评级）以确定合作资格。',
    bps: [],
    wps: [],
  },

  // ============ SPL 供应级 ============
  {
    code: 'SPL.1', name: 'Supplier Tendering', nameZh: '供应商投标', groupCode: 'SPL', stdVersion: '3.1',
    purpose: '响应客户招标需求，提交包含技术/项目/法律承诺的投标方案。',
    bps: [],
    wps: [],
  },
  {
    code: 'SPL.2', name: 'Product Release', nameZh: '产品发布', groupCode: 'SPL', stdVersion: '3.1',
    purpose: '控制产品/软件发布的发布条件（版本、验证状态、批准），确保发布物受控可追溯。',
    bps: [],
    wps: [],
  },
]);

// ============ 4.0 新增/语义变更过程 ============
export const ASPICE_PROCESSES_40_ONLY: P[] = withPamCatalog([
  {
    code: 'HWE.1', name: 'Hardware Requirements Analysis', nameZh: '硬件需求分析', groupCode: 'HWE', stdVersion: '4.0', only40: true,
    purpose: '将系统需求中分配给硬件部分转换为硬件需求集，建立双向可追溯性。',
    bps: [],
    wps: [],
  },
  {
    code: 'HWE.2', name: 'Hardware Design', nameZh: '硬件设计', groupCode: 'HWE', stdVersion: '4.0', only40: true,
    purpose: '设计硬件架构与详细设计，将硬件需求分配到硬件元素。',
    bps: [],
    wps: [],
  },
  {
    code: 'HWE.3', name: 'Verification against Hardware Design', nameZh: '硬件设计验证', groupCode: 'HWE', stdVersion: '4.0', only40: true,
    purpose: '验证硬件实现符合硬件设计（静态/仿真/样件测试）。',
    bps: [],
    wps: [],
  },
  {
    code: 'HWE.4', name: 'Verification against Hardware Requirements', nameZh: '硬件需求验证', groupCode: 'HWE', stdVersion: '4.0', only40: true,
    purpose: '验证硬件实现满足硬件需求（合格性测试）。',
    bps: [],
    wps: [],
  },
  {
    code: 'MCE.1', name: 'Mechanical Component Requirements Analysis', nameZh: '机械组件需求分析', groupCode: 'MCE', stdVersion: '4.0', only40: true,
    purpose: '将系统需求中分配给机械组件的部分转换为机械组件需求。',
    bps: [],
    wps: [],
  },
  {
    code: 'MCE.2', name: 'Mechanical Component Design', nameZh: '机械组件设计', groupCode: 'MCE', stdVersion: '4.0', only40: true,
    purpose: '设计机械组件（3D 模型/图纸/材料）。',
    bps: [],
    wps: [],
  },
  {
    code: 'MCE.3', name: 'Mechanical Component Sample Production', nameZh: '机械组件样件生产', groupCode: 'MCE', stdVersion: '4.0', only40: true,
    purpose: '生产机械组件样件用于验证。',
    bps: [],
    wps: [],
  },
  {
    code: 'MCE.4', name: 'Test against Mechanical Component Design', nameZh: '机械组件设计验证', groupCode: 'MCE', stdVersion: '4.0', only40: true,
    purpose: '测试样件符合机械组件设计。',
    bps: [],
    wps: [],
  },
  {
    code: 'MCE.5', name: 'Test against Mechanical Component Requirements', nameZh: '机械组件需求验证', groupCode: 'MCE', stdVersion: '4.0', only40: true,
    purpose: '测试样件满足机械组件需求。',
    bps: [],
    wps: [],
  },
  {
    code: 'MSE.1', name: 'Mechanical System Requirements Analysis', nameZh: '机械系统需求分析', groupCode: 'MSE', stdVersion: '4.0', only40: true,
    purpose: '分析并指定机械系统需求。',
    bps: [],
    wps: [],
  },
  {
    code: 'MSE.2', name: 'Mechanical System Architectural Design', nameZh: '机械系统架构设计', groupCode: 'MSE', stdVersion: '4.0', only40: true,
    purpose: '设计机械系统架构（组件布局与接口）。',
    bps: [],
    wps: [],
  },
  {
    code: 'MSE.3', name: 'Mechanical System Integration and Integration Test', nameZh: '机械系统集成与集成测试', groupCode: 'MSE', stdVersion: '4.0', only40: true,
    purpose: '集成机械组件并验证组件间交互。',
    bps: [],
    wps: [],
  },
  {
    code: 'MSE.4', name: 'Mechanical System Qualification Test', nameZh: '机械系统合格性测试', groupCode: 'MSE', stdVersion: '4.0', only40: true,
    purpose: '验证机械系统满足机械系统需求。',
    bps: [],
    wps: [],
  },
  {
    code: 'PIM.3', name: 'Process Improvement', nameZh: '过程改进', groupCode: 'PIM', stdVersion: '4.0', only40: true,
    purpose: '基于度量与评估结果持续改进组织过程（4.0 新增）。',
    bps: [],
    wps: [],
  },
  {
    code: 'REU.2', name: 'Reuse Program Management', nameZh: '复用管理', groupCode: 'REU', stdVersion: '4.0', only40: true,
    purpose: '管理可复用资产的识别、评估与使用（4.0 新增）。',
    bps: [],
    wps: [],
  },
  // 4.0 SUP 语义变更：文档管理 / 配置管理 / 问题解决 / 变更请求（编号与 3.1 不同）
  {
    code: 'SUP.7', name: 'Documentation Management', nameZh: '文档管理', groupCode: 'SUP', stdVersion: '4.0', only40: true,
    purpose: '管理项目文档的创建、维护与发布（4.0 语义：SUP.7 由配置管理改为文档管理）。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.8', name: 'Configuration Management', nameZh: '配置管理', groupCode: 'SUP', stdVersion: '4.0', only40: true,
    purpose: '建立并维护配置项与基线，确保配置完整性（4.0 语义：配置管理移至 SUP.8）。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.9', name: 'Problem Resolution Management', nameZh: '问题解决管理', groupCode: 'SUP', stdVersion: '4.0', only40: true,
    purpose: '确保问题被识别、分析并控制到解决（4.0 语义：问题解决管理为 SUP.9，支持敏捷问题流）。',
    bps: [],
    wps: [],
  },
  {
    code: 'SUP.10', name: 'Change Request Management', nameZh: '变更请求管理', groupCode: 'SUP', stdVersion: '4.0', only40: true,
    purpose: '确保变更请求被分析、评审并受控实施（4.0 语义：变更请求管理为 SUP.10）。',
    bps: [],
    wps: [],
  },
]);

export const ALL_PROCESSES: P[] = [...ASPICE_PROCESSES_31, ...ASPICE_PROCESSES_40_ONLY];

// 过程组显示信息
export const PROCESS_GROUPS: Record<string, { name: string; nameZh: string; color: string }> = {
  SYS: { name: 'System Engineering', nameZh: '系统级（V 模型左侧）', color: '#1b6ca8' },
  SWE: { name: 'Software Engineering', nameZh: '软件级（V 模型核心）', color: '#0ca678' },
  SUP: { name: 'Supporting Processes', nameZh: '支持级', color: '#722ed1' },
  MAN: { name: 'Management Processes', nameZh: '管理级', color: '#fa8c16' },
  ACQ: { name: 'Acquisition', nameZh: '采购级', color: '#cf1322' },
  SPL: { name: 'Supply', nameZh: '供应级', color: '#eb2f96' },
  HWE: { name: 'Hardware Engineering', nameZh: '硬件级（4.0）', color: '#08979c' },
  MCE: { name: 'Mechanical Components', nameZh: '机械组件（4.0）', color: '#d4b106' },
  MSE: { name: 'Mechanical Systems', nameZh: '机械系统（4.0）', color: '#9f8f00' },
  PIM: { name: 'Process Improvement', nameZh: '过程改进（4.0）', color: '#531dab' },
  REU: { name: 'Reuse', nameZh: '复用（4.0）', color: '#5c6b7a' },
};

// 能力等级与过程属性（评估模型，Phase 2 使用）
export const CAPABILITY_LEVELS = [
  { level: 0, name: 'Incomplete', nameZh: '不完全' },
  { level: 1, name: 'Performed', nameZh: '已执行', pa: ['PA1.1'] },
  { level: 2, name: 'Managed', nameZh: '已管理', pa: ['PA2.1', 'PA2.2'] },
  { level: 3, name: 'Established', nameZh: '已建立', pa: ['PA3.1', 'PA3.2'] },
  { level: 4, name: 'Predictable', nameZh: '可预测', pa: ['PA4.1', 'PA4.2'] },
  { level: 5, name: 'Innovating', nameZh: '创新', pa: ['PA5.1', 'PA5.2'] },
] as const;

export const PA_NAMES: Record<string, string> = {
  'PA1.1': '过程执行 Process Performance',
  'PA2.1': '绩效管理 Performance Management',
  'PA2.2': '工作产品管理 Work Product Management',
  'PA3.1': '过程定义 Process Definition',
  'PA3.2': '过程部署 Process Deployment',
  'PA4.1': '过程测量 Process Measurement',
  'PA4.2': '过程控制 Process Control',
  'PA5.1': '过程创新 Process Innovation',
  'PA5.2': '创新实施 Innovation Implementation',
};

export const PA_RATINGS = [
  { value: 'N', label: 'N — 未达到 (Not achieved)', score: 0 },
  { value: 'P', label: 'P — 部分达到 (Partially achieved)', score: 1 },
  { value: 'L', label: 'L — 大部分达到 (Largely achieved)', score: 2 },
  { value: 'F', label: 'F — 完全达到 (Fully achieved)', score: 3 },
] as const;

// ============ V 模型条目层级（每个过程层的条目化对象）============
// 各层条目在「V 模型条目中心」统一创建/跟踪，跨层通过追溯链接（trace_links）形成完整 V 链：
// SYS-REQ →(实现) SYS-ARCH →(分配) SW-REQ →(实现) SW-ARCH →(细化) DD →(实现) UNIT →(验证) TC →(回归) …
export interface VLayerMeta {
  key: string;          // reqType 值
  label: string;        // 显示名（中文）
  labelEn?: string;     // 显示名（英文，出海/外方演示用）
  prefix: string;       // 编号前缀（nextSeq 自动编号）
  process: string;      // 所属 A-SPICE 过程
  processName: string;  // 过程名（中文）
  processNameEn?: string; // 过程名（英文，A-SPICE 官方）
  color: string;
  desc: string;
  oldKeys?: string[];   // 兼容旧值（sys/sw）
}

export const V_LAYERS: VLayerMeta[] = [
  { key: 'user_req', label: '用户需求', labelEn: 'User Requirements', prefix: 'UR-REQ', process: 'SYS.1', processName: '需求挖掘', processNameEn: 'Requirements Elicitation', color: '#0b7285', desc: 'SYS.1 输出：利益相关方/用户需求（最高层，可分解为系统需求）', oldKeys: [] },
  { key: 'sys_req', label: '系统需求', labelEn: 'System Requirements', prefix: 'SYS-REQ', process: 'SYS.2', processName: '系统需求分析', processNameEn: 'System Requirements Analysis', color: '#1b6ca8', desc: 'SYS.2 输出：可验证、可追溯的系统需求条目', oldKeys: ['sys'] },
  { key: 'sys_arch', label: '系统架构元素', labelEn: 'System Architecture Elements', prefix: 'SYS-ARCH', process: 'SYS.3', processName: '系统架构设计', processNameEn: 'System Architectural Design', color: '#08979c', desc: 'SYS.3 输出：系统元素（硬件/软件/机械/接口）及其职责', oldKeys: [] },
  { key: 'hw_req', label: '硬件需求', labelEn: 'Hardware Requirements', prefix: 'HW-REQ', process: 'HWE.1', processName: '硬件需求分析', processNameEn: 'Hardware Requirements Analysis', color: '#5f3dc4', desc: '硬件需求（3.1 下由 SYS.3 架构分配；4.0 下对应 HWE.1）：可验证的硬件需求条目', oldKeys: [] },
  { key: 'sw_req', label: '软件需求', labelEn: 'Software Requirements', prefix: 'SW-REQ', process: 'SWE.1', processName: '软件需求分析', processNameEn: 'Software Requirements Analysis', color: '#0ca678', desc: 'SWE.1 输出：由系统需求分配而来的软件需求条目', oldKeys: ['sw'] },
  { key: 'sw_arch', label: '软件架构元素', labelEn: 'Software Architecture Elements', prefix: 'SW-ARCH', process: 'SWE.2', processName: '软件架构设计', processNameEn: 'Software Architectural Design', color: '#531dab', desc: 'SWE.2 输出：软件元素（模块/组件）及其接口', oldKeys: [] },
  { key: 'dd', label: '详细设计', labelEn: 'Detailed Design', prefix: 'DD', process: 'SWE.3', processName: '软件详细设计与单元构建', processNameEn: 'Software Detailed Design and Unit Construction', color: '#fa8c16', desc: 'SWE.3 输出：软件单元级详细设计（算法/数据结构/接口）', oldKeys: ['dd'] },
  { key: 'unit', label: '软件单元', labelEn: 'Software Unit', prefix: 'UNIT', process: 'SWE.3', processName: '软件详细设计与单元构建', processNameEn: 'Software Detailed Design and Unit Construction', color: '#d4b106', desc: 'SWE.3 输出：可独立验证的软件单元（函数/类/模块）', oldKeys: [] },
  { key: 'task', label: '任务条目', labelEn: 'Task Item', prefix: 'TASK', process: 'SWE.3', processName: '软件详细设计与单元构建', processNameEn: 'Software Detailed Design and Unit Construction', color: '#e8590c', desc: 'SWE.3 输出：详细设计分解的开发任务（不含代码实现），带状态/负责人', oldKeys: [] },
];
// 层显示名按语言取用（英文无 labelEn 时回退中文）
export function vLayerLabel(l: Pick<VLayerMeta, 'label' | 'labelEn'> | undefined, lng: string | undefined): string {
  if (!l) return '';
  if (lng && lng.toLowerCase().startsWith('en')) return l.labelEn || l.label;
  return l.label;
}


// 过程 → 条目层映射（过程卡片显示条目数用）
export const PROCESS_LAYER_MAP: Record<string, string[]> = {
  'SYS.1': ['user_req'],
  'SYS.2': ['sys_req'],
  'SYS.3': ['sys_arch', 'hw_req'],
  'HWE.1': ['hw_req'],
  'SWE.1': ['sw_req'],
  'SWE.2': ['sw_arch'],
  'SWE.3': ['dd', 'unit', 'task'],
};

// 需求树合法子层（父层 → 可选的子层列表；空=叶子）
export const CHILD_LAYER_MAP: Record<string, string[]> = {
  user_req: ['sys_req'],
  sys_req: ['sys_arch', 'hw_req', 'sw_req'],
  sys_arch: ['hw_req', 'sw_req'],
  hw_req: ['task'],
  sw_req: ['sw_arch'],
  sw_arch: ['dd', 'unit'],
  dd: ['task', 'unit'],
  unit: ['task'],
  task: [],
  other: [],
};

// 兼容旧 reqType 值 → 新 VLayer
export function normalizeVLayer(t?: string): string {
  if (!t) return 'sys_req';
  const hit = V_LAYERS.find((l) => l.key === t || (l.oldKeys || []).includes(t));
  return hit ? hit.key : 'other';
}
