const fs = require('fs');
const path = require('path');

// Read the file content
const filePath = path.join(__dirname, 'diagrams/system-architecture.md');
const content = fs.readFileSync(filePath, 'utf8');

// Test the regex
const regex = /```mermaid\n([\s\S]*?)```/g;
const blocks = [];
let match;

console.log('🔍 Testing regex on system-architecture.md...');
console.log('File length:', content.length);

while ((match = regex.exec(content)) !== null) {
  blocks.push(match[1].trim());
  console.log(`Found block ${blocks.length}:`);
  console.log(match[1].substring(0, 100) + '...');
  console.log('---');
}

console.log(`\nTotal blocks found: ${blocks.length}`);

// Let's also check for any triple backticks
const tripleBacktickCount = (content.match(/```/g) || []).length;
console.log(`Total triple backticks found: ${tripleBacktickCount}`);

// Show first few hundred characters
console.log('\nFirst 200 characters of file:');
console.log(content.substring(0, 200));
