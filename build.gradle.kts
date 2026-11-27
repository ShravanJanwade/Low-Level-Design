// Aggregate entry points, so CI and npm scripts can call one task from the repository root.

tasks.register("verifyContent") {
    group = "verification"
    description = "Compiles every Java file in java-content with --release 17 and runs every test."
    dependsOn(gradle.includedBuild("java-content").task(":verifyContent"))
}

tasks.register("runnerTest") {
    group = "verification"
    description = "Runs the runner service's own tests."
    dependsOn(gradle.includedBuild("runner").task(":test"))
}

tasks.register("runnerDist") {
    group = "distribution"
    description = "Builds the runner service into apps/runner/build/install/runner."
    dependsOn(gradle.includedBuild("runner").task(":installDist"))
}
