const { withDangerousMod, withAndroidManifest, withProjectBuildGradle } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const NATIVE_SRC = path.join(__dirname, 'android');

module.exports = function withFingerprint(config) {
  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    const mainActivity = manifest.application?.[0]?.activity?.[0];
    if (mainActivity) {
      if (!mainActivity['intent-filter']) mainActivity['intent-filter'] = [];
      if (!mainActivity['meta-data']) mainActivity['meta-data'] = [];

      const hasUSBFilter = mainActivity['intent-filter'].some((f) =>
        f.action?.some((a) => a.$?.['android:name'] === 'android.hardware.usb.action.USB_DEVICE_ATTACHED')
      );
      if (!hasUSBFilter) {
        mainActivity['intent-filter'].push({
          action: [{ $: { 'android:name': 'android.hardware.usb.action.USB_DEVICE_ATTACHED' } }],
        });
      }

      const hasUsbMeta = mainActivity['meta-data'].some(
        (m) => m.$?.['android:name'] === 'android.hardware.usb.action.USB_DEVICE_ATTACHED'
      );
      if (!hasUsbMeta) {
        mainActivity['meta-data'].push({
          $: {
            'android:name': 'android.hardware.usb.action.USB_DEVICE_ATTACHED',
            'android:resource': '@xml/device_filter',
          },
        });
      }
    }
    return config;
  });

  config = withDangerousMod(config, [
    'android',
    (config) => {
      const projectRoot = config.modRequest.platformProjectRoot;
      const appSrcMain = path.join(projectRoot, 'app/src/main');
      const javaDir = path.join(appSrcMain, 'java/com/buzzapp/fingerprint');
      const resXml = path.join(appSrcMain, 'res/xml');

      if (!fs.existsSync(javaDir)) fs.mkdirSync(javaDir, { recursive: true });
      if (!fs.existsSync(resXml)) fs.mkdirSync(resXml, { recursive: true });

      // Copy native Kotlin files
      const ktFiles = fs.readdirSync(NATIVE_SRC).filter(f => f.endsWith('.kt'));
      for (const file of ktFiles) {
        fs.copyFileSync(path.join(NATIVE_SRC, file), path.join(javaDir, file));
      }

      // Copy device filter XML
      const deviceFilterSrc = path.join(NATIVE_SRC, 'xml/device_filter.xml');
      if (fs.existsSync(deviceFilterSrc)) {
        fs.copyFileSync(deviceFilterSrc, path.join(resXml, 'device_filter.xml'));
      }

      // Register native package in MainApplication (location depends on the
      // app's package name, so scan the whole java tree instead of assuming a path)
      const javaRoot = path.join(appSrcMain, 'java');
      const found = [];
      const walk = (dir) => {
        for (const entry of fs.readdirSync(dir)) {
          const p = path.join(dir, entry);
          if (fs.statSync(p).isDirectory()) walk(p);
          else if (entry === 'MainApplication.kt' || entry === 'MainApplication.java') found.push(p);
        }
      };
      walk(javaRoot);

      const mainApplicationKt = found.find((f) => f.endsWith('.kt'));
      const mainApplicationPath = found.find((f) => f.endsWith('.java'));

      let mainAppFile = mainApplicationKt || mainApplicationPath || null;
      let isKotlin = Boolean(mainApplicationKt);

      if (mainAppFile) {
        let content = fs.readFileSync(mainAppFile, 'utf8');
        const packageName = 'com.buzzapp.fingerprint.FingerprintPackage';

        if (!content.includes(packageName)) {
          const importLine = isKotlin
            ? `import ${packageName}\n`
            : `import ${packageName};\n`;

          // Add import after existing imports
          const lastImportIdx = content.lastIndexOf('import ');
          const endOfImportLine = content.indexOf('\n', lastImportIdx);
          if (endOfImportLine !== -1) {
            content = content.slice(0, endOfImportLine + 1) + importLine + content.slice(endOfImportLine + 1);
          }

          if (isKotlin) {
            // New Architecture Kotlin template:
            //   PackageList(this).packages.apply {
            //     // Packages that cannot be autolinked yet can be added manually here, for example:
            //     // add(MyReactNativePackage())
            //   }
            if (content.includes('PackageList(this).packages.apply')) {
              content = content.replace(
                '// add(MyReactNativePackage())',
                `add(${packageName}())`
              );
            } else if (/return\s+packages\s*;?\n/.test(content)) {
              content = content.replace(
                /return\s+packages\s*;?\n/,
                `packages.add(${packageName}())\n            return packages\n`
              );
            }
          } else if (/packages\.add\(/.test(content)) {
            content = content.replace(
              /packages\.add\(/g,
              `packages.add(${packageName}()\n            // original: packages.add(`
            );
          } else if (/return\s+packages\s*;/.test(content)) {
            content = content.replace(
              /return\s+packages\s*;/,
              `packages.add(${packageName}());\n    return packages;`
            );
          }

          fs.writeFileSync(mainAppFile, content, 'utf8');
        }
      }

      return config;
    },
  ]);

  return config;
};
