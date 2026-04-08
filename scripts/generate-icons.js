const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const iconSource = path.join(__dirname, '../src/assets/logo.png');
const androidResPath = path.join(__dirname, '../android/app/src/main/res');

const androidIcons = [
  { folder: 'mipmap-mdpi', size: 48 },
  { folder: 'mipmap-hdpi', size: 72 },
  { folder: 'mipmap-xhdpi', size: 96 },
  { folder: 'mipmap-xxhdpi', size: 144 },
  { folder: 'mipmap-xxxhdpi', size: 192 },
];

async function generateAndroidIcons() {
  console.log('Generating Android icons...');
  for (const icon of androidIcons) {
    const destFolder = path.join(androidResPath, icon.folder);
    if (!fs.existsSync(destFolder)) fs.mkdirSync(destFolder, { recursive: true });

    // ic_launcher.png
    await sharp(iconSource)
      .resize(icon.size, icon.size)
      .toFile(path.join(destFolder, 'ic_launcher.png'));

    // ic_launcher_round.png
    const radius = icon.size / 2;
    const circleSvg = Buffer.from(
      `<svg><circle cx="${radius}" cy="${radius}" r="${radius}" /></svg>`
    );

    await sharp(iconSource)
      .resize(icon.size, icon.size)
      .composite([{ input: circleSvg, blend: 'dest-in' }])
      .toFile(path.join(destFolder, 'ic_launcher_round.png'));
    
    console.log(`- Generated ${icon.folder} (${icon.size}x${icon.size})`);
  }
}

async function generateSplash() {
  console.log('Generating Android splash screens...');
  // Simple splash: logo centered on background
  const splashSizes = [
    { folder: 'drawable-mdpi', width: 320, height: 480 },
    { folder: 'drawable-hdpi', width: 480, height: 800 },
    { folder: 'drawable-xhdpi', width: 720, height: 1280 },
    { folder: 'drawable-xxhdpi', width: 960, height: 1600 },
    { folder: 'drawable-xxxhdpi', width: 1280, height: 1920 },
  ];

  for (const splash of splashSizes) {
    const destFolder = path.join(androidResPath, splash.folder);
    if (!fs.existsSync(destFolder)) fs.mkdirSync(destFolder, { recursive: true });

    const logoSize = Math.min(splash.width, splash.height) * 0.4;
    
    await sharp({
      create: {
        width: splash.width,
        height: splash.height,
        channels: 4,
        background: { r: 15, g: 23, b: 42, alpha: 1 }, // #0F172A
      }
    })
    .composite([{
      input: await sharp(iconSource).resize(Math.round(logoSize)).toBuffer(),
      gravity: 'center'
    }])
    .toFile(path.join(destFolder, 'launch_screen.png'));

    console.log(`- Generated ${splash.folder} (${splash.width}x${splash.height})`);
  }
}

generateAndroidIcons()
  .then(() => generateSplash())
  .then(() => console.log('Done!'))
  .catch(err => console.error(err));
