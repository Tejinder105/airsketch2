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

      // Add rotation
      if (!content.includes('rotation={node.rotation || 0}')) {
        content = content.replace(/(\<Group[^>]*?y=\{node\.y\})/, '$1\n      rotation={node.rotation || 0}');
        changed = true;
      }

      // Add color to roughjs stroke
      if (fullPath.includes('rough') && !content.includes('node.color')) {
        content = content.replace(/stroke:\s*'#([A-F0-9a-f]{3,6})'/g, (match, p1) => {
          return `stroke: node.color || '#${p1}'`;
        });
        changed = true;
      }
      
      // Add color to React Konva stroke (for clean renderers)
      if (!fullPath.includes('rough') && !content.includes('node.color')) {
          content = content.replace(/stroke="([^"]+)"/g, (match, p1) => {
              if(p1 === "yellow" || p1 === "transparent" || p1 === "blue") return match;
              return `stroke={node.color || "${p1}"}`;
          });
          changed = true;
      }

      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${file}`);
      }
    }
  }
};

updateDir(path.join(__dirname, 'src', 'renderers'));
