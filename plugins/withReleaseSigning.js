// Firma release con keystore.properties (compilación local). Si no existe el archivo, usa la firma de depuración.
const { withAppBuildGradle } = require('@expo/config-plugins');
module.exports = (config) => withAppBuildGradle(config, (c) => {
  let g = c.modResults.contents;
  if (g.includes('keystore.properties')) return c;
  g = g.replace(/android\s*\{/, `def keystoreProps = new Properties()
def keystoreFile = rootProject.file("keystore.properties")
if (keystoreFile.exists()) { keystoreFile.withInputStream { keystoreProps.load(it) } }

android {`);
  g = g.replace(/signingConfigs\s*\{/, `signingConfigs {
        release {
            if (keystoreFile.exists()) {
                storeFile rootProject.file(keystoreProps['storeFile'])
                storePassword keystoreProps['storePassword']
                keyAlias keystoreProps['keyAlias']
                keyPassword keystoreProps['keyPassword']
            }
        }`);
  g = g.replace(/(release\s*\{[^}]*?)signingConfig signingConfigs\.debug/, `$1signingConfig keystoreFile.exists() ? signingConfigs.release : signingConfigs.debug`);
  c.modResults.contents = g; return c;
});
