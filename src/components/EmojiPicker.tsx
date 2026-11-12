import React, { useState } from 'react';
import { EMOJI_CATEGORIES } from '../utils/emoji';
import './EmojiPicker.css';

interface EmojiPickerProps {
  /** 选中 emoji 后回调；面板保持开启，方便连续插入 */
  onSelect: (emoji: string) => void;
}

/**
 * Emoji 表情面板：分类 tab + 网格布局。
 * 面板本体不含 Popover（由使用方包裹），点击 emoji 只回调不关闭。
 * 所有按钮均为 type="button"（组件渲染在 Form 内，默认 type 会触发表单提交）。
 */
const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect }) => {
  const [activeKey, setActiveKey] = useState(EMOJI_CATEGORIES[0].key);
  const active = EMOJI_CATEGORIES.find((cat) => cat.key === activeKey) || EMOJI_CATEGORIES[0];

  return (
    <div className="emoji-picker" role="group" aria-label="Emoji 表情面板">
      <div className="emoji-picker-tabs" role="tablist">
        {EMOJI_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            role="tab"
            aria-selected={cat.key === activeKey}
            className={`emoji-picker-tab ${cat.key === activeKey ? 'emoji-picker-tab-active' : ''}`}
            onClick={() => setActiveKey(cat.key)}
          >
            <span className="emoji-picker-tab-icon">{cat.icon}</span>
            <span className="emoji-picker-tab-label">{cat.label}</span>
          </button>
        ))}
      </div>
      <div className="emoji-picker-grid" role="tabpanel">
        {active.emojis.map((emoji) => (
          <button
            key={emoji}
            type="button"
            className="emoji-picker-item"
            onClick={() => onSelect(emoji)}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmojiPicker;
