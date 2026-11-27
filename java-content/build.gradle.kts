// Verifies every lesson unit, exercise and snippet with the runner's own compile-and-test harness.
plugins {
    java
}

val verifier: SourceSet = sourceSets.create("verifier") {
    java.srcDir("../apps/runner/src/sandbox/java")
    resources.srcDir("../apps/runner/src/sandbox/resources")
}

dependencies {
    "verifierImplementation"(platform(libs.junit.bom))
    "verifierImplementation"(libs.junit.jupiter)
    "verifierImplementation"(libs.junit.platform.launcher)
    "verifierImplementation"(libs.archunit)
    "verifierImplementation"(libs.slf4j.api)
    "verifierRuntimeOnly"(libs.slf4j.nop)
}

tasks.withType<JavaCompile>().configureEach {
    options.release.set(21)
    options.encoding = "UTF-8"
}

val contentDir: String = projectDir.absolutePath
val reportDir: String = layout.buildDirectory.dir("verification").get().asFile.absolutePath

val verifyContent = tasks.register<JavaExec>("verifyContent") {
    group = "verification"
    description = "Compiles every lesson unit, exercise and snippet with javac --release 17, " +
        "runs their tests and captures program output into build/verification/report.json."
    classpath = verifier.runtimeClasspath
    mainClass.set("dev.blueprintlld.sandbox.ContentVerifier")
    args(contentDir, reportDir, "--release", "17")
    outputs.upToDateWhen { false }
}

tasks.named("check") {
    dependsOn(verifyContent)
}
