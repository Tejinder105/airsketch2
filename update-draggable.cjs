const fs = require('fs');
const path = require('path');

const updateDir = (dir) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      updateDir(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;

      // Replace draggable={activeTool === 'select'} with draggable={activeTool === 'select' && !node.isLocked}
      if (content.includes("draggable={activeTool === 'select'}")) {
        content = content.replace(/draggable=\{activeTool === 'select'\}/g, "draggable={activeTool === 'select' && !node.isLocked}");
        changed = true;
      }
      
      // Also for double quotes if any
      if (content.includes('draggable={activeTool === "select"}')) {
        content = content.replace(/draggable=\{activeTool === "select"\}/g, 'draggable={activeTool === "select" && !node.isLocked}');
        changed = true;
      }

      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated draggable in ${file}`);
      }
    }
  }
};

updateDir(path.join(__dirname, 'src', 'renderers'));
