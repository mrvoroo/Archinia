const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const sizes = [
  { name: "icon", size: 32 },
  { name: "apple-icon", size: 180 },
];

const publicDir = path.join(__dirname, "..", "public");
const appDir = path.join(__dirname, "..", "src", "app");
const logoPath = path.join(publicDir, "Black Modern A letter Logo (1).png");

async function generateCircularIcon(name, size) {
  const half = size / 2;
  const circleSvg = `
    <svg width="${size}" height="${size}">
      <circle cx="${half}" cy="${half}" r="${half}" fill="white"/>
    </svg>
  `;

  const mask = Buffer.from(circleSvg);
  const outPath = path.join(appDir, `${name}.png`);

  await sharp(logoPath)
    .resize(size, size)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toFile(outPath);

  console.log(`Generated ${name}.png (${size}x${size})`);
}

async function main() {
  if (!fs.existsSync(logoPath)) {
    console.error("Logo not found:", logoPath);
    process.exit(1);
  }
  for (const { name, size } of sizes) {
    await generateCircularIcon(name, size);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
