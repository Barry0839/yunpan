import type { ReactNode } from 'react';
import { Tooltip } from 'antd';
import { QuestionCircleOutlined } from '@ant-design/icons';

/**
 * 统一的 tips 提示：问号图标 + 悬浮气泡说明。
 * 所有角色页面共用，保证 tips 行为一致（桌面端悬浮、触屏/键盘可达）。
 */
export default function HelpTip({ title }: { title: ReactNode }) {
  return (
    <Tooltip title={title} placement="topLeft">
      <QuestionCircleOutlined
        aria-label="提示"
        style={{ marginLeft: 6, color: '#94a3b8', cursor: 'help', fontSize: 13, verticalAlign: 'baseline' }}
      />
    </Tooltip>
  );
}
