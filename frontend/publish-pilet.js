const { execSync } = require("child_process");
const path = require("path");
require("dotenv").config();
const fs = require("fs"); // FIX: missing import

const feedUrl = process.env.PIRAL_FEED_URL;
const feedKey = process.env.PIRAL_FEED_KEY;

if (!feedUrl || !feedKey) {
    console.error("❌ Missing PIRAL_FEED_URL or PIRAL_FEED_KEY in .env");
    process.exit(1);
}

const distFolder = path.join("dist", "pilet");

function run(cmd) {
    console.log(`➡️  ${cmd}`);
    execSync(cmd, { stdio: "inherit" });
}

try {

    console.log("⬆️  Bumping version (patch)...");

    const newVersion = execSync("npm version patch").toString().trim();

    console.log(`🎉 New version: ${newVersion}`);

    console.log("🏗️  Building pilet...");
    run("npx pilet build");

    console.log(`📂 Packing pilet to: ${distFolder}`);
    run(`npx pilet pack --target ${distFolder}`);

    const publishCmd = `npx pilet publish --url "${feedUrl}" --api-key "${feedKey}" --fresh`;
    console.log(`🚀 Publishing to ${feedUrl}`);
    run(publishCmd);

    console.log("✅ Publish completed successfully!");
} catch (err) {
    console.error("❌ Publish failed:", err.message);
    process.exit(1);
}
