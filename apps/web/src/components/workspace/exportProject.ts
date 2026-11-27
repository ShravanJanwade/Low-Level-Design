import JSZip from 'jszip';
import gradlewScript from '../../../../../gradlew?raw';
import gradlewBat from '../../../../../gradlew.bat?raw';
import wrapperProperties from '../../../../../gradle/wrapper/gradle-wrapper.properties?raw';
import wrapperJarUrl from '../../../../../gradle/wrapper/gradle-wrapper.jar?url';
import type { JavaFileRef } from '@content/types';

/** Versions match gradle/libs.versions.toml, so exported projects test like the runner does. */
const JUNIT_VERSION = '6.1.3';
const ARCHUNIT_VERSION = '1.5.1';

type ExportInput = {
  id: string;
  title: string;
  brief?: string;
  mainClass: string;
  release: 17 | 21;
  mainFiles: JavaFileRef[];
  testFiles: JavaFileRef[];
};

function buildScript(mainClass: string, release: number): string {
  return `plugins {
    java
    application
}

repositories {
    mavenCentral()
}

dependencies {
    testImplementation(platform("org.junit:junit-bom:${JUNIT_VERSION}"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
    testImplementation("com.tngtech.archunit:archunit:${ARCHUNIT_VERSION}")
}

application {
    mainClass = "${mainClass}"
}

tasks.withType<JavaCompile>().configureEach {
    options.release = ${release}
    options.encoding = "UTF-8"
}

tasks.test {
    useJUnitPlatform()
}
`;
}

function readme({ title, brief, mainClass, release }: ExportInput): string {
  return `# ${title}

Exported from Blueprint LLD.

${brief ?? ''}

## Run it

- Open this folder in IntelliJ IDEA (File, then Open). It imports the Gradle build on its own.
- From a terminal: \`./gradlew test\` runs the tests, and \`./gradlew run\` runs \`${mainClass}\`. On Windows, use \`gradlew.bat\`.
- Needs a JDK 17 or newer. The code compiles with \`--release ${release}\`.

The visible tests and the design checks are in \`src/test/java\`. The hidden tests stay in the app, so Submit there to run them.
`;
}

/** Builds a Gradle project zip that opens directly in IntelliJ. */
export async function exportProject(input: ExportInput): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder(input.id) as JSZip;
  root.file('settings.gradle.kts', `rootProject.name = "${input.id}"\n`);
  root.file('build.gradle.kts', buildScript(input.mainClass, input.release));
  root.file('README.md', readme(input));
  root.file('.gitignore', '.gradle/\nbuild/\n.idea/\n*.iml\nout/\n');
  root.file('gradlew', gradlewScript, { unixPermissions: '755' });
  root.file('gradlew.bat', gradlewBat);
  root.file('gradle/wrapper/gradle-wrapper.properties', wrapperProperties);
  const jar = await fetch(wrapperJarUrl).then((r) => r.arrayBuffer());
  root.file('gradle/wrapper/gradle-wrapper.jar', jar, { binary: true });
  for (const f of input.mainFiles) root.file(`src/main/java/${f.path}`, f.source);
  for (const f of input.testFiles) root.file(`src/test/java/${f.path}`, f.source);
  return zip.generateAsync({ type: 'blob', platform: 'UNIX' });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
