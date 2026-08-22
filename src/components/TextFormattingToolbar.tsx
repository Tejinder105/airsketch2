import useCanvasStore from '../store/canvasStore';
import useHistoryStore from '../store/historyStore';
import useTool from '../store/uiStore';
import useViewportStore from '../store/viewportStore';
import useInterctionStore from '../store/interactionStore';
import { createUpdateTextStyleCommand, createUpdateTextAlignCommand } from '../lib/commands';
import type { TextStyle, TextAlign, DiagramNode } from '../store/canvasStore';
import { Button } from './ui/button';
import {
  RiBold,
  RiItalic,
  RiAlignLeft,
  RiAlignCenter,
  RiAlignRight,
  RiAddLine,
  RiSubtractLine,
} from '@remixicon/react';

const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72];
const DEFAULT_COLOR = '#1F2937';
const DEFAULT_STYLE: TextStyle = {
  fontSize: 16,
  fontFamily: 'Inter, sans-serif',
  color: DEFAULT_COLOR,
  bold: false,
  italic: false,
};

type TextTarget = DiagramNode & { defaultStyle?: TextStyle; align?: TextAlign };

export default function TextFormattingToolbar() {
  const { nodes, selectedNodeIds } = useCanvasStore();
  const { pushCommand } = useHistoryStore();
  const { theme } = useTool();
  const { scale, offsetX, offsetY } = useViewportStore();
  const { isEditingText, editingTextNodeId } = useInterctionStore();

  // Target the editing text node, else a single selected text node.
  let node: TextTarget | null = null;
  if (isEditingText && editingTextNodeId) {
    node = (nodes.find(n => n.id === editingTextNodeId && n.type === 'text') as TextTarget) ?? null;
  }
  if (!node) {
    const selected = nodes.filter(n => selectedNodeIds.includes(n.id) && n.type === 'text');
    if (selected.length === 1) node = selected[0] as TextTarget;
  }
  if (!node) return null;

  const currentStyle = node.defaultStyle || DEFAULT_STYLE;
  const currentAlign: TextAlign = node.align || 'left';

  const applyStyle = (updates: Partial<TextStyle>) => {
    const before = { ...currentStyle };
    const after = { ...currentStyle, ...updates };
    const cmd = createUpdateTextStyleCommand(node!.id, before, after);
    cmd.execute();
    pushCommand(cmd);
  };

  const applyAlign = (a: TextAlign) => {
    if (a === currentAlign) return;
    const cmd = createUpdateTextAlignCommand(node!.id, currentAlign, a);
    cmd.execute();
    pushCommand(cmd);
  };

  const increaseFontSize = () => {
    const next = FONT_SIZES.find(s => s > currentStyle.fontSize) || currentStyle.fontSize;
    applyStyle({ fontSize: next });
  };
  const decreaseFontSize = () => {
    const idx = FONT_SIZES.indexOf(currentStyle.fontSize);
    const next = idx > 0 ? FONT_SIZES[idx - 1] : currentStyle.fontSize;
    applyStyle({ fontSize: next });
  };

  // Screen-space position above the node.
  const left = Math.max(8, Math.min(window.innerWidth - 360, node.x * scale + offsetX));
  const top = Math.max(8, node.y * scale + offsetY - 44);
  const isDark = theme === 'dark';

  const toolbarStyle: React.CSSProperties = {
    position: 'fixed',
    left,
    top,
    zIndex: 10001,
    display: 'flex',
    alignItems: 'center',
    gap: '2px',
    padding: '4px',
    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
    border: `1px solid ${isDark ? '#374151' : '#E5E7EB'}`,
    borderRadius: '8px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  };
  const btn = { width: '28px', height: '28px', padding: 0 };
  const divider = { width: '1px', height: '16px', background: isDark ? '#374151' : '#E5E7EB', margin: '0 4px' };

  return (
    <div
      data-text-toolbar
      style={toolbarStyle}
      // Keep the edit textarea focused so clicking a control doesn't commit the edit.
      onMouseDown={e => e.preventDefault()}
    >
      <Button size="icon" variant="ghost" onClick={decreaseFontSize} style={btn} title="Decrease font size">
        <RiSubtractLine className="h-4 w-4" />
      </Button>
      <span className="text-xs min-w-[20px] text-center" style={{ color: isDark ? '#E5E7EB' : '#374151' }}>
        {currentStyle.fontSize}
      </span>
      <Button size="icon" variant="ghost" onClick={increaseFontSize} style={btn} title="Increase font size">
        <RiAddLine className="h-4 w-4" />
      </Button>

      <div style={divider} />

      <Button size="icon" variant={currentStyle.bold ? 'default' : 'ghost'} onClick={() => applyStyle({ bold: !currentStyle.bold })} style={btn} title="Bold (Ctrl+B)">
        <RiBold className="h-4 w-4" />
      </Button>
      <Button size="icon" variant={currentStyle.italic ? 'default' : 'ghost'} onClick={() => applyStyle({ italic: !currentStyle.italic })} style={btn} title="Italic (Ctrl+I)">
        <RiItalic className="h-4 w-4" />
      </Button>

      <div style={divider} />

      <label
        title="Text color"
        style={{
          width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: 6, cursor: 'pointer', border: `1px solid ${isDark ? '#374151' : '#E5E7EB'}`, position: 'relative',
        }}
      >
        <span style={{ display: 'block', width: 16, height: 16, borderRadius: 4, background: currentStyle.color }} />
        <input
          type="color"
          value={currentStyle.color}
          onChange={e => applyStyle({ color: e.target.value })}
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0, padding: 0 }}
        />
      </label>

      <div style={divider} />

      <Button size="icon" variant={currentAlign === 'left' ? 'default' : 'ghost'} onClick={() => applyAlign('left')} style={btn} title="Align left">
        <RiAlignLeft className="h-4 w-4" />
      </Button>
      <Button size="icon" variant={currentAlign === 'center' ? 'default' : 'ghost'} onClick={() => applyAlign('center')} style={btn} title="Align center">
        <RiAlignCenter className="h-4 w-4" />
      </Button>
      <Button size="icon" variant={currentAlign === 'right' ? 'default' : 'ghost'} onClick={() => applyAlign('right')} style={btn} title="Align right">
        <RiAlignRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
