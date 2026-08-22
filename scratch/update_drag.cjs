const fs = require('fs');
const path = require('path');

const cleanFiles = [
  'CircleRenderer.tsx',
  'DiamondRenderer.tsx',
  'EllipseRenderer.tsx',
  'HexagonRenderer.tsx',
  'ParallelogramRenderer.tsx',
  'RectangleRenderer.tsx',
  'StickyRenderer.tsx',
  'TextRenderer.tsx',
  'TriangleRenderer.tsx'
].map(f => path.join(__dirname, '../src/renderers', f));

const roughFiles = [
  'RoughActor.tsx',
  'RoughCircle.tsx',
  'RoughCloud.tsx',
  'RoughCylinder.tsx',
  'RoughDiamond.tsx',
  'RoughDocument.tsx',
  'RoughEllipse.tsx',
  'RoughHexagon.tsx',
  'RoughParallelogram.tsx',
  'RoughRectangle.tsx',
  'RoughSticky.tsx',
  'RoughText.tsx',
  'RoughTriangle.tsx'
].map(f => path.join(__dirname, '../src/renderers/rough', f));

function processFile(filePath, isRough) {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Add import if not present
  if (!content.includes('useNodeDrag')) {
    const targetImport = isRough ? "import useTool from '../../store/uiStore';" : "import useTool from '../store/uiStore';";
    const replacementImport = isRough
      ? "import useTool from '../../store/uiStore';\nimport { useNodeDrag } from '../../lib/useNodeDrag';"
      : "import useTool from '../store/uiStore';\nimport { useNodeDrag } from '../lib/useNodeDrag';";
    
    if (content.includes(targetImport)) {
      content = content.replace(targetImport, replacementImport);
    } else {
      console.error(`Could not find targetImport in ${filePath}`);
    }
  }

  // 2. Add hook call if not present
  if (!content.includes('useNodeDrag(node.id')) {
    const targetHook = "const { activeTool } = useTool();";
    const replacementHook = "const { activeTool } = useTool();\n  const { onDragStart, onDragMove, onDragEnd } = useNodeDrag(node.id, node.x, node.y);";
    if (content.includes(targetHook)) {
      content = content.replace(targetHook, replacementHook);
    } else {
      console.error(`Could not find targetHook in ${filePath}`);
    }
  }

  // 3. Add drag events to Group if not present
  if (!content.includes('onDragEnd={onDragEnd}')) {
    const targetDrag = "draggable={activeTool === 'select' && !node.isLocked}";
    const replacementDrag = "draggable={activeTool === 'select' && !node.isLocked}\n      onDragStart={onDragStart}\n      onDragMove={onDragMove}\n      onDragEnd={onDragEnd}";
    if (content.includes(targetDrag)) {
      content = content.replace(targetDrag, replacementDrag);
    } else {
      console.error(`Could not find targetDrag in ${filePath}`);
    }
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${path.basename(filePath)}`);
}

cleanFiles.forEach(f => processFile(f, false));
roughFiles.forEach(f => processFile(f, true));
console.log('All 22 files processed successfully!');
