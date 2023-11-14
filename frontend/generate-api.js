const { execSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const https = require('https');
require('dotenv').config();

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const baseUrl = process.env.VITE_GENERATE_API_BASE_URL;
const swaggerPath = process.env.VITE_SWAGGER_PATH || '/swagger/v1/swagger.json';

if (!baseUrl) {
  console.error('❌ Missing VITE_GENERATE_API_BASE_URL in .env');
  process.exit(1);
}

const swaggerUrl = `${baseUrl.replace(/\/$/, '')}${swaggerPath}`;

const tmpSwaggerFile = './swagger.raw.json';
const bundledSwaggerFile = './swagger.bundled.json';

const outputDir = './src/api/generated';
const clientFile = './src/api/client.ts';
const indexFile = './src/api/index.ts';

/* ─────────────────────────────────────────────────────────────── */
/* Download swagger locally (CRITICAL FIX)                          */
/* ─────────────────────────────────────────────────────────────── */

function downloadSwagger(url, outFile) {
  const client = url.startsWith('https') ? https : http;

  return new Promise((resolve, reject) => {
    console.log(`⬇️  Downloading Swagger: ${url}`);

    client
      .get(url, res => {
        if (res.statusCode !== 200) {
          reject(new Error(`Swagger download failed (${res.statusCode})`));
          return;
        }

        let data = '';
        res.on('data', chunk => (data += chunk));
        res.on('end', () => {
          fs.writeFileSync(outFile, data, 'utf8');
          console.log(`✅ Saved Swagger → ${outFile}`);
          resolve();
        });
      })
      .on('error', reject);
  });
}

(async () => {
  try {
    /* Ensure output dir exists */
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log(`📁 Created: ${outputDir}`);
    }

    /* Step 1: Download swagger */
    await downloadSwagger(swaggerUrl, tmpSwaggerFile);

    /* Step 2: Bundle swagger (eliminates $ref issues) */
    console.log('📦 Bundling Swagger...');
    execSync(
      `npx @apidevtools/swagger-cli bundle "${tmpSwaggerFile}" --outfile "${bundledSwaggerFile}" --type json`,
      { stdio: 'inherit' }
    );

    /* Step 3: Generate API client */
    console.log('⚙️ Generating API client...');
    execSync(
      [
        'npx openapi-typescript-codegen',
        `--input "${bundledSwaggerFile}"`,
        `--output "${outputDir}"`,
        '--client axios',
        '--useUnionTypes',
        '--exportCore true',
        '--exportServices true',
        '--exportModels true'
      ].join(' '),
      { stdio: 'inherit' }
    );

    /* Step 4: Write client config */
    const clientConfig = `/**
 * Auto-generated API client setup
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

    /* Step 5: Create barrel index */
    const indexContent = `export * from './generated';
export * from './client';
`;

    fs.writeFileSync(indexFile, indexContent, 'utf8');
    console.log(`✅ Created API index: ${indexFile}`);

    console.log('🎉 API client generation completed successfully.');
  } catch (err) {
    console.error('❌ API generation failed');
    console.error(err);
    process.exit(1);
  }
})();
