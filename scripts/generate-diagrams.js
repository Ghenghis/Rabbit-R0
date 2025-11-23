#!/usr/bin/env node

/**
 * Free Open-Source Diagram Generator
 * Converts Mermaid diagrams to SVG/PNG for universal IDE compatibility
 * 
 * Requirements: npm install -g @mermaid-js/mermaid-cli
 * Usage: node scripts/generate-diagrams.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class DiagramGenerator {
  constructor() {
    this.diagramsDir = path.join(__dirname, '../diagrams');
    this.outputDir = path.join(__dirname, '../diagrams/images');
    this.mmdc = 'mmdc'; // Mermaid CLI command
  }

  async generateAllDiagrams() {
    console.log('🎨 Generating Open-Source Diagram Images...\n');
    
    // Ensure output directory exists
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }

    // Find all markdown files with Mermaid diagrams
    const markdownFiles = this.findMarkdownFiles();
    
    for (const file of markdownFiles) {
      await this.processFile(file);
    }

    console.log('✅ Diagram generation complete!');
    console.log(`📁 Images saved to: ${this.outputDir}`);
    console.log('🌐 Now viewable in ANY IDE including Windsurf!\n');
  }

  findMarkdownFiles() {
    const files = [];
    
    function scanDirectory(dir) {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.')) {
          scanDirectory(fullPath);
        } else if (item.endsWith('.md')) {
          files.push(fullPath);
        }
      }
    }
    
    scanDirectory(this.diagramsDir);
    return files;
  }

  async processFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const mermaidBlocks = this.extractMermaidBlocks(content);
    
    console.log(`📁 File: ${filePath}`);
    console.log(`🔍 Found ${mermaidBlocks.length} Mermaid blocks`);
    
    if (mermaidBlocks.length === 0) {
      console.log(`   No Mermaid blocks found\n`);
      return;
    }

    const fileName = path.basename(filePath, '.md');
    console.log(`📊 Processing: ${fileName}.md`);
    
    for (let i = 0; i < mermaidBlocks.length; i++) {
      const block = mermaidBlocks[i];
      const diagramName = `${fileName}-diagram-${i + 1}`;
      
      console.log(`   Generating diagram ${i + 1}: ${diagramName}`);
      await this.generateDiagram(block, diagramName);
    }
    console.log('');
  }

  extractMermaidBlocks(content) {
    const blocks = [];
    // Handle both Windows (\r\n) and Unix (\n) line endings
    const regex = /```mermaid[\r\n]+([\s\S]*?)```/g;
    let match;
    
    while ((match = regex.exec(content)) !== null) {
      blocks.push(match[1].trim());
    }
    
    return blocks;
  }

  async generateDiagram(mermaidCode, diagramName) {
    const tempFile = path.join(this.outputDir, `${diagramName}.mmd`);
    const outputFile = path.join(this.outputDir, `${diagramName}.svg`);
    
    // Write temporary Mermaid file
    fs.writeFileSync(tempFile, mermaidCode);
    
    try {
      // Generate SVG using Mermaid CLI (free open-source)
      const command = `${this.mmdc} -i ${tempFile} -o ${outputFile} -t neutral -b white`;
      execSync(command, { stdio: 'pipe' });
      
      console.log(`  ✅ Generated: ${diagramName}.svg`);
      
      // Clean up temp file
      fs.unlinkSync(tempFile);
      
    } catch (error) {
      console.error(`  ❌ Failed to generate ${diagramName}:`, error.message);
      
      // Clean up temp file on error
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  }

  createImageReferences() {
    console.log('📝 Creating image reference guide...');
    
    let referenceContent = `# Diagram Image References

## Universal Viewing Solution

### Free Open-Source Images (Viewable Everywhere)
- **Format**: SVG (scalable vector graphics)
- **Compatibility**: Windsurf, VS Code, IntelliJ, web browsers
- **Generation**: Mermaid CLI (open-source)

### Generated Diagrams
`;

    const imageFiles = fs.readdirSync(this.outputDir)
      .filter(file => file.endsWith('.svg'))
      .sort();

    for (const file of imageFiles) {
      referenceContent += `#### ${file}
\`\`\`markdown
![${file}](${file})
\`\`\`\n\n`;
    }

    fs.writeFileSync(
      path.join(this.outputDir, 'README.md'),
      referenceContent
    );

    console.log('✅ Reference guide created!');
  }
}

// Auto-install Mermaid CLI if not available
function checkMermaidCLI() {
  try {
    execSync('mmdc --version', { stdio: 'pipe' });
    return true;
  } catch (error) {
    console.log('📦 Installing Mermaid CLI (free open-source)...');
    try {
      execSync('npm install -g @mermaid-js/mermaid-cli', { stdio: 'inherit' });
      console.log('✅ Mermaid CLI installed successfully!\n');
      return true;
    } catch (installError) {
      console.error('❌ Failed to install Mermaid CLI.');
      console.error('Please run manually: npm install -g @mermaid-js/mermaid-cli');
      return false;
    }
  }
}

// Main execution
async function main() {
  console.log('🎯 Free Open-Source Diagram Generator for Universal IDE Compatibility\n');
  
  if (!checkMermaidCLI()) {
    process.exit(1);
  }

  const generator = new DiagramGenerator();
  await generator.generateAllDiagrams();
  generator.createImageReferences();
  
  console.log('🎉 Success! Your diagrams are now viewable in Windsurf and any IDE!');
  console.log('💡 Tip: Use the generated SVG images in your markdown files');
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = DiagramGenerator;
