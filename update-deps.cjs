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

      // Find the useMemo dependency array. It usually looks like `}, [node.width, node.height]);` or similar.
      // We want to add `node.color` to it if it's not already there.
      // E.g., `}, [node.width, node.height])` -> `}, [node.width, node.height, node.color])`

      const useMemoRegex = /\},\s*\[([^\]]+)\]\);/g;
      
      content = content.replace(useMemoRegex, (match, p1) => {
        if (!p1.includes('node.color')) {
          changed = true;
          return `}, [${p1.trim()}, node.color]);`;
        }
        return match;
      });

      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated deps in ${file}`);
      }
    }
  }
};

updateDir(path.join(__dirname, 'src', 'renderers'));
