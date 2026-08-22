import { useEffect, useRef, useState } from 'react';
import useCanvasStore from '../store/canvasStore';
import useInterctionStore from '../store/interactionStore';
import useViewportStore from '../store/viewportStore';
import useHistoryStore from '../store/historyStore';
import { createCommitTextEditCommand, createDeleteNodeCommand } from '../lib/commands';
import { measureText } from '../lib/text-measure';
import type { DiagramNode, TextRun, TextStyle, TextAlign } from '../store/canvasStore';

const DEFAULT_STYLE: TextStyle = {
  fontSize: 16,
  fontFamily: 'Inter, sans-serif',
  color: '#1F2937',
  bold: false,
  italic: false,
};

const PADDING = 10;
const MIN_HEIGHT = 24;
const MAX_AUTO_WIDTH = 600;

type Snapshot = {
  content: TextRun[];
  defaultStyle?: TextStyle;
  align?: TextAlign;
  lineHeight?: number;
  width?: number;
  height?: number;
};

function snapshotOf(node: DiagramNode): Snapshot {
  return {
    content: node.content ? node.content.map(r => ({ ...r })) : [],
    defaultStyle: node.defaultStyle,
    align: node.align,
    lineHeight: node.lineHeight,
    width: node.width,
    height: node.height,
  };
}

function textOf(node: DiagramNode): string {
  return node.content && node.content.length > 0
    ? node.content.map(r => r.text).join('')
    : node.text || '';
}

export default function TextEditorOverlay() {
  const { nodes } = useCanvasStore();
  const { isEditingText, editingTextNodeId, setIsEditingText, setEditingTextNodeId } = useInterctionStore();
  const { scale, offsetX, offsetY } = useViewportStore();
  const { pushCommand } = useHistoryStore();

  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const beforeRef = useRef<Snapshot | null>(null);
  const [text, setText] = useState('');

  const node = nodes.find(n => n.id === editingTextNodeId);
  const isEditing = isEditingText && !!node;

  const defaultStyle = node?.defaultStyle || DEFAULT_STYLE;
  const align = node?.align || 'left';
  const lineHeight = node?.lineHeight || 1.2;
  const sizingMode = node?.sizingMode || 'auto';

  // Enter edit: capture "before" snapshot, seed text, focus at end.
  useEffect(() => {
    if (!isEditing || !node) return;
    beforeRef.current = snapshotOf(node);
    setText(textOf(node));

    const id = window.setTimeout(() => {
      const ta = taRef.current;
      if (!ta) return;
      ta.focus();
      const len = ta.value.length;
      ta.setSelectionRange(len, len);
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditingText, editingTextNodeId]);

  // Resize the textarea to match content as the user types.
  useEffect(() => {
    if (!isEditing || !node) return;
    const ta = taRef.current;
    if (!ta) return;

    const weight = defaultStyle.bold ? 'bold' : 'normal';
    const fixedWidth = sizingMode === 'fixed-width' || sizingMode === 'fixed-both';

    if (fixedWidth) {
      // Width locked to node; only height grows.
      const measured = measureText(text, defaultStyle.fontSize, defaultStyle.fontFamily, weight, lineHeight, node.width - PADDING * 2);
      ta.style.width = `${node.width * scale}px`;
      ta.style.height = `${Math.max(MIN_HEIGHT, measured.height + PADDING * 2) * scale}px`;
    } else {
      // Auto: grow width with content up to MAX_AUTO_WIDTH, then wrap.
      const unwrapped = measureText(text, defaultStyle.fontSize, defaultStyle.fontFamily, weight, lineHeight);
      const worldWidth = Math.min(MAX_AUTO_WIDTH, Math.max(60, unwrapped.width + PADDING * 2));
      const useMax = unwrapped.width + PADDING * 2 > MAX_AUTO_WIDTH;
      const measured = useMax
        ? measureText(text, defaultStyle.fontSize, defaultStyle.fontFamily, weight, lineHeight, MAX_AUTO_WIDTH - PADDING * 2)
        : unwrapped;
      ta.style.width = `${worldWidth * scale}px`;
      ta.style.height = `${Math.max(MIN_HEIGHT, measured.height + PADDING * 2) * scale}px`;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, scale, isEditing, node?.width, node?.sizingMode, defaultStyle, lineHeight]);

  // Click outside (not on textarea, not on the formatting toolbar) commits the edit.
  useEffect(() => {
    if (!isEditing) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (taRef.current?.contains(target)) return;
      if ((target as Element)?.closest?.('[data-text-toolbar]')) return;
      commit();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => window.removeEventListener('pointerdown', onPointerDown, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing, text]);

  if (!isEditing || !node) return null;

  function commit() {
    const before = beforeRef.current;
    const editingNode = useCanvasStore.getState().nodes.find(n => n.id === editingTextNodeId);
    if (!editingNode || !before) {
      setIsEditingText(false);
      setEditingTextNodeId(null);
      return;
    }

    const value = text;

    if (value.trim() === '') {
      // Empty after edit → remove the node (one undoable step)
      const del = createDeleteNodeCommand(editingNode);
      del.execute();
      pushCommand(del);
    } else {
      const style = editingNode.defaultStyle || DEFAULT_STYLE;
      const lh = editingNode.lineHeight || 1.2;
      const fixed = editingNode.sizingMode === 'fixed-width' || editingNode.sizingMode === 'fixed-both';
      const weight = style.bold ? 'bold' : 'normal';

      let width = editingNode.width;
      let height = editingNode.height;
      if (!fixed) {
        const unwrapped = measureText(value, style.fontSize, style.fontFamily, weight, lh);
        const useMax = unwrapped.width + PADDING * 2 > MAX_AUTO_WIDTH;
        width = Math.min(MAX_AUTO_WIDTH, Math.max(60, unwrapped.width + PADDING * 2));
        const measured = useMax
          ? measureText(value, style.fontSize, style.fontFamily, weight, lh, MAX_AUTO_WIDTH - PADDING * 2)
          : unwrapped;
        height = Math.max(MIN_HEIGHT, measured.height + PADDING * 2);
      } else {
        const measured = measureText(value, style.fontSize, style.fontFamily, weight, lh, editingNode.width - PADDING * 2);
        height = Math.max(MIN_HEIGHT, measured.height + PADDING * 2);
      }

      const beforeText = before.content.length > 0 ? before.content.map(r => r.text).join('') : '';
      const changed = beforeText !== value || before.width !== width || before.height !== height;

      if (changed || beforeText === '') {
        const after: Snapshot = {
          content: [{ text: value }],
          defaultStyle: style,
          align: editingNode.align,
          lineHeight: lh,
          width,
          height,
        };
        const cmd = createCommitTextEditCommand(editingNode.id, before, after);
        cmd.execute();
        pushCommand(cmd);
      }
    }

    beforeRef.current = null;
    setIsEditingText(false);
    setEditingTextNodeId(null);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      commit();
    }
  }

  const left = node.x * scale + offsetX;
  const top = node.y * scale + offsetY;

  const textareaStyle: React.CSSProperties = {
    position: 'fixed',
    left,
    top,
    margin: 0,
    padding: `${PADDING * scale}px`,
    border: '1px solid #3B82F6',
    outline: 'none',
    background: 'transparent',
    color: defaultStyle.color,
    fontSize: `${defaultStyle.fontSize * scale}px`,
    fontFamily: defaultStyle.fontFamily,
    fontWeight: defaultStyle.bold ? 'bold' : 'normal',
    fontStyle: defaultStyle.italic ? 'italic' : 'normal',
    lineHeight,
    textAlign: align,
    whiteSpace: 'pre-wrap',
    overflow: 'hidden',
    resize: 'none',
    zIndex: 10000,
    boxSizing: 'border-box',
  };

  return (
    <textarea
      ref={taRef}
      value={text}
      onChange={e => setText(e.target.value)}
      onKeyDown={onKeyDown}
      style={textareaStyle}
      spellCheck={false}
    />
  );
}
