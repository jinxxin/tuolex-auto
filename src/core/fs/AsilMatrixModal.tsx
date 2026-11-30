import { useState } from 'react';
import { Modal, Select, Tag, Alert, Typography, Space, Descriptions } from 'antd';
import { useTranslation } from 'react-i18next';
import { ASIL_TAG_TEXT, ASIL_COLOR } from './data';
import { asilOfRaw } from './asil';
import type { FsAsil, FsSeverity, FsExposure, FsControllability } from '../types';

const { Text } = Typography;

// ASIL 定级查询器（评审/自查用）
// 说明：这里提供的是「按 S/E/C 现算结果」的查询器，不整表复刻标准表格。
// 判定规则依据公开资料独立整理（S0/E0/C0 短路 QM；S3+E1+C3 默认 A，可论证降级），
// 规范性依据请以持权标准副本为准。
export function AsilMatrixModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const [s, setS] = useState<FsSeverity>('S3');
  const [e, setE] = useState<FsExposure>('E4');
  const [c, setC] = useState<FsControllability>('C3');

  const result: FsAsil = asilOfRaw(s, e, c);
  const tag = (a: FsAsil) => (
    <Tag color={ASIL_COLOR[a]} style={{ marginRight: 0, minWidth: 56, textAlign: 'center' }}>{ASIL_TAG_TEXT[a]}</Tag>
  );

  const options = <T extends string>(list: T[]) => list.map((v) => ({ value: v, label: v }));

  return (
    <Modal open={open} onCancel={onClose} footer={null} width={560} title={t('haraPage.ref')}>
      <Alert type="info" showIcon message={t('haraPage.noteA')} style={{ marginBottom: 12 }} />
      <Descriptions size="small" column={1} style={{ marginBottom: 12 }}>
        <Descriptions.Item label={t('fsRef.rule')}>
          <Text type="secondary" style={{ fontSize: 12 }}>{t('fsRef.ruleText')}</Text>
        </Descriptions.Item>
      </Descriptions>
      <Space wrap style={{ marginBottom: 16 }}>
        <span>{t('fsRef.severity')}</span>
        <Select size="small" style={{ width: 90 }} value={s} onChange={setS} options={options(['S0', 'S1', 'S2', 'S3'] as FsSeverity[])} />
        <span>{t('fsRef.exposure')}</span>
        <Select size="small" style={{ width: 90 }} value={e} onChange={setE} options={options(['E0', 'E1', 'E2', 'E3', 'E4'] as FsExposure[])} />
        <span>{t('fsRef.controllability')}</span>
        <Select size="small" style={{ width: 90 }} value={c} onChange={setC} options={options(['C0', 'C1', 'C2', 'C3'] as FsControllability[])} />
      </Space>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#f6f9fc', borderRadius: 8 }}>
        <Text strong>{t('fsRef.result')}</Text>
        {tag(result)}
        <Text type="secondary" style={{ fontSize: 12 }}>{s} + {e} + {c}</Text>
      </div>
      <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 12 }}>{t('fsRef.disclaimer')}</Text>
    </Modal>
  );
}
