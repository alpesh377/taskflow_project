/**
 * Patches react-native-css-interop's stringify function to handle
 * objects with throwing getters (e.g. NavigationStateContext).
 * 
 * Bug: Object.entries() in the debug stringify triggers getters that throw,
 * crashing the app when NativeWind logs upgrade warnings.
 */
const fs = require('fs');
const path = require('path');

const filePath = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-css-interop',
  'dist',
  'runtime',
  'native',
  'render-component.js'
);

if (!fs.existsSync(filePath)) {
  console.log('[patch] react-native-css-interop not found, skipping patch.');
  process.exit(0);
}

let content = fs.readFileSync(filePath, 'utf8');

const BUGGY = `        for (const entry of Object.entries(value)) {
            newValue[entry[0]] = replace(entry[0], entry[1]);
        }`;

const FIXED = `        try {
            for (const entry of Object.entries(value)) {
                try {
                    newValue[entry[0]] = replace(entry[0], entry[1]);
                } catch (e) {
                    newValue[entry[0]] = "[Unserializable]";
                }
            }
        } catch (e) {
            seen.delete(value);
            return "[Unserializable]";
        }`;

if (content.includes(BUGGY)) {
  content = content.replace(BUGGY, FIXED);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('[patch] ✅ Patched react-native-css-interop stringify (NavigationContext fix)');
} else if (content.includes('[Unserializable]')) {
  console.log('[patch] ✅ react-native-css-interop already patched.');
} else {
  console.log('[patch] ⚠️  Could not find target code to patch in render-component.js');
}
