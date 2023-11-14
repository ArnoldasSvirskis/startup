const { execSync } = require('child_process');
const fs = require('fs');
require('dotenv').config();
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const baseUrl = process.env.VITE_GENERATE_API_BASE_URL;
const swaggerPath = process.env.VITE_SWAGGER_PATH || '/swagger/v1/swagger.json';

if (!baseUrl) {
    console.error('❌ Missing VITE_API_BASE_URL in .env');
    process.exit(1);
}

const swaggerUrl = `${baseUrl.replace(/\/$/, '')}${swaggerPath}`;
const outputDir = './src/api/generated';
const clientFile = './src/api/client.ts';
const indexFile = './src/api/index.ts';
const requestFile = './src/api/shell-request.ts';

// ✅ Ensure output dir exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log(`📁 Created: ${outputDir}`);
}

const cmd = [
    'npx openapi-typescript-codegen',
    `--input "${swaggerUrl}"`,
    `--output "${outputDir}"`,
    '--client axios',
    '--useUnionTypes',
    '--exportCore true',
    '--exportServices true',
    '--exportModels true'
].join(' ');


console.log(`⚙️ Generating API client from: ${swaggerUrl}`);
execSync(cmd, { stdio: 'inherit' });

// ✅ Write client config (text output — not executed in Node)
const clientConfig = `/**
 * Auto-generated API client setup for this pilet
 * Do NOT edit manually — run "npm run generate:api"
 */
import { OpenAPI } from './generated/core/OpenAPI';

OpenAPI.BASE = import.meta.env.VITE_API_BASE_URL || '${baseUrl}';
OpenAPI.WITH_CREDENTIALS = true;
OpenAPI.TOKEN = async () => {
  const token = localStorage.getItem('access_token');
  return token ?? '';
};
`;

fs.writeFileSync(clientFile, clientConfig, 'utf8');
console.log(`✅ Created API setup file: ${clientFile}`);

// ✅ Create index barrel for cleaner imports
const indexContent = `export * from './generated';
export * from './client';
`;
fs.writeFileSync(indexFile, indexContent, 'utf8');
console.log(`✅ Created API index: ${indexFile}`);

console.log('🎉 API client generation completed successfully.');
