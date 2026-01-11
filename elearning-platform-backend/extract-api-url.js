const fs = require('fs');
const path = require('path');

// Read CDK outputs
const outputsPath = path.join(__dirname, 'cdk-outputs.json');
if (!fs.existsSync(outputsPath)) {
    console.error('cdk-outputs.json not found');
    process.exit(1);
}

const outputs = JSON.parse(fs.readFileSync(outputsPath, 'utf8'));
const apiUrl = outputs?.ElearningPlatformBackendStack?.ApiUrl;

if (!apiUrl) {
    console.error('ApiUrl not found in CDK outputs');
    process.exit(1);
}

// Remove trailing slash
const cleanApiUrl = apiUrl.replace(/\/$/, '');

// Update frontend .env file
const envPath = path.join(__dirname, '..', 'frontend', '.env');
let envContent = '';

if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
    // Replace existing REACT_APP_API_URL or add it
    if (envContent.includes('REACT_APP_API_URL=')) {
        envContent = envContent.replace(/REACT_APP_API_URL=.*$/m, `REACT_APP_API_URL=${cleanApiUrl}`);
    } else {
        envContent += `\nREACT_APP_API_URL=${cleanApiUrl}\n`;
    }
} else {
    envContent = `REACT_APP_API_URL=${cleanApiUrl}\nREACT_APP_AWS_REGION=us-east-1\n`;
}

fs.writeFileSync(envPath, envContent);

console.log(`\n Updated frontend/.env with API URL: ${cleanApiUrl}\n`);
