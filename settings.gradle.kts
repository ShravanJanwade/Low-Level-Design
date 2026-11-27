// Composite build: the Java runner service and the java-content verification build.
rootProject.name = "blueprint-lld"

includeBuild("apps/runner")
includeBuild("java-content")
