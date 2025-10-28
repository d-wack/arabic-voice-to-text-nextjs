/**
 * Build CSS for package distribution
 * 
 * This script processes Tailwind CSS and outputs a single CSS file for the package.
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

async function buildCSS() {
  console.log('🎨 Building CSS...');
  
  const distDir = path.join(__dirname, '..', 'dist');
  
  // Ensure dist directory exists
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }
  
  try {
    // Run Tailwind CSS build
    await execAsync('npx tailwindcss -i ./src/styles/package.css -o ./dist/package.css --minify');
    
    console.log('✅ CSS built successfully: dist/package.css');
  } catch (error) {
    console.error('❌ Failed to build CSS:', error.message);
    process.exit(1);
  }
}

buildCSS();
