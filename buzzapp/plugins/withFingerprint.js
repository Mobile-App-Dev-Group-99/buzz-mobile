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
      const hasUSBFilter = mainActivity['intent-filter'].some((f) =>
        f.action?.some((a) => a.$['android:name'] === 'android.hardware.usb.action.USB_DEVICE_ATTACHED')
      );
      if (!hasUSBFilter) {
        mainActivity['intent-filter'].push({
          action: [{ $: { 'android:name': 'android.hardware.usb.action.USB_DEVICE_ATTACHED' } }],
          'meta-data': [{
            $: {
              'android:name': 'android.hardware.usb.action.USB_DEVICE_ATTACHED',
              'android:resource': '@xml/device_filter',
            },
          }],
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

      // Register native package in MainApplication
      const mainApplicationPath = path.join(javaDir, '..', 'MainApplication.java');
      const mainApplicationKt = path.join(javaDir, '..', 'MainApplication.kt');

      let mainAppFile = null;
      let isKotlin = false;
      if (fs.existsSync(mainApplicationKt)) {
        mainAppFile = mainApplicationKt;
        isKotlin = true;
      } else if (fs.existsSync(mainApplicationPath)) {
        mainAppFile = mainApplicationPath;
      }

      if (mainAppFile) {
        let content = fs.readFileSync(mainAppFile, 'utf8');
        const packageName = 'com.buzzapp.fingerprint.FingerprintPackage';

        if (!content.includes(packageName)) {
          const importLine = isKotlin
            ? `import ${packageName}\n`
            : `import ${packageName};\n`;

          // Add import after existing imports
          const lastImportIdx = content.lastIndexOf(isKotlin ? 'import ' : 'import ');
          const endOfImportLine = content.indexOf('\n', lastImportIdx);
          if (endOfImportLine !== -1) {
            content = content.slice(0, endOfImportLine + 1) + importLine + content.slice(endOfImportLine + 1);
          }

          // Add package to getPackages
          if (content.includes('getPackages()')) {
            content = content.replace(
              /packages\.add\(/g,
              `packages.add(${packageName}()\n            // original: packages.add(`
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
