// The Java runner service: compiles, runs and tests learner code in a sandboxed child JVM.
rootProject.name = "runner"

dependencyResolutionManagement {
    repositories {
        mavenCentral()
    }
    versionCatalogs {
        create("libs") {
            from(files("../../gradle/libs.versions.toml"))
        }
    }
}
