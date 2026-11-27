// The runner service (HTTP, google-java-format) plus the sandbox harness that runs in child JVMs.
plugins {
    java
    application
}

group = "dev.blueprintlld"
version = "0.1.0"

val sandbox: SourceSet = sourceSets.create("sandbox")

/** JVM flags google-java-format needs to reach javac's parser on JDK 16 and later. */
val formatterJvmArgs = listOf(
    "--add-exports=jdk.compiler/com.sun.tools.javac.api=ALL-UNNAMED",
    "--add-exports=jdk.compiler/com.sun.tools.javac.code=ALL-UNNAMED",
    "--add-exports=jdk.compiler/com.sun.tools.javac.file=ALL-UNNAMED",
    "--add-exports=jdk.compiler/com.sun.tools.javac.parser=ALL-UNNAMED",
    "--add-exports=jdk.compiler/com.sun.tools.javac.tree=ALL-UNNAMED",
    "--add-exports=jdk.compiler/com.sun.tools.javac.util=ALL-UNNAMED",
)

val sandboxJar = tasks.register<Jar>("sandboxJar") {
    description = "Packages the sandbox harness that runs inside each child JVM."
    archiveBaseName.set("runner-sandbox")
    from(sandbox.output)
}

/** Everything the child JVM needs: the harness, JUnit, ArchUnit and SLF4J. Never the service. */
val sandboxClasspath: FileCollection =
    files(sandboxJar) + configurations[sandbox.runtimeClasspathConfigurationName]

dependencies {
    "sandboxImplementation"(platform(libs.junit.bom))
    "sandboxImplementation"(libs.junit.jupiter)
    "sandboxImplementation"(libs.junit.platform.launcher)
    "sandboxImplementation"(libs.archunit)
    "sandboxImplementation"(libs.slf4j.api)
    "sandboxRuntimeOnly"(libs.slf4j.nop)

    implementation(files(sandboxJar))
    implementation(libs.google.java.format)
    implementation(libs.anthropic.java)

    testImplementation(platform(libs.junit.bom))
    testImplementation(libs.junit.jupiter)
    testImplementation(libs.junit.platform.launcher)
    testImplementation(libs.archunit)
    testRuntimeOnly(libs.slf4j.nop)
}

tasks.withType<JavaCompile>().configureEach {
    options.release.set(21)
    options.encoding = "UTF-8"
    options.compilerArgs.add("-Xlint:all,-serial,-processing")
}

application {
    mainClass.set("dev.blueprintlld.runner.RunnerServer")
    applicationDefaultJvmArgs = formatterJvmArgs + listOf("-Xmx192m", "-XX:-UsePerfData")
}

distributions {
    main {
        contents {
            into("lib/sandbox") {
                from(sandboxClasspath)
            }
        }
    }
}

/** Passes the sandbox classpath to a JVM as -Drunner.sandboxClasspath, resolved at execution time. */
class SandboxClasspathArgument(@get:Classpath val classpath: FileCollection) : CommandLineArgumentProvider {
    override fun asArguments(): Iterable<String> = listOf("-Drunner.sandboxClasspath=${classpath.asPath}")
}

tasks.named<JavaExec>("run") {
    dependsOn(sandboxJar)
    jvmArgumentProviders.add(SandboxClasspathArgument(sandboxClasspath))
}

tasks.test {
    useJUnitPlatform()
    dependsOn(sandboxJar)
    jvmArgs(formatterJvmArgs)
    jvmArgumentProviders.add(SandboxClasspathArgument(sandboxClasspath))
    testLogging {
        events("failed")
        exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL
    }
}
