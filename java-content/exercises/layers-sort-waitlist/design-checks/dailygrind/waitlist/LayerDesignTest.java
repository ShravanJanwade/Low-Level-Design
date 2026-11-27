package dailygrind.waitlist;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class LayerDesignTest {
    private static final String APP = "dailygrind.waitlist";

    @Test
    @DisplayName("WaitingParty lives in the model package")
    void model() {
        assertLivesIn("model", "WaitingParty");
    }

    @Test
    @DisplayName("WaitlistRepository and InMemoryWaitlistRepository live in the repository package")
    void repository() {
        assertLivesIn("repository", "WaitlistRepository", "InMemoryWaitlistRepository");
    }

    @Test
    @DisplayName("CallOrder and FirstFitCallOrder live in the strategy package")
    void strategy() {
        assertLivesIn("strategy", "CallOrder", "FirstFitCallOrder");
    }

    @Test
    @DisplayName("WaitlistService lives in the service package")
    void service() {
        assertLivesIn("service", "WaitlistService");
    }

    @Test
    @DisplayName("NobodyFitsException lives in the exception package")
    void exception() {
        assertLivesIn("exception", "NobodyFitsException");
    }

    @Test
    @DisplayName("strategies and repositories never reach up into the service")
    void nothingBelowUsesTheService() {
        noClasses()
                .that().resideInAnyPackage(APP + ".strategy..", APP + ".repository..")
                .should().dependOnClassesThat().resideInAPackage(APP + ".service..")
                .because("a lower layer that calls up ties the layers in a loop; move the rule it borrows down into the model")
                .allowEmptyShould(true)
                .check(classes());
    }

    @Test
    @DisplayName("the model depends on no other layer")
    void modelStandsAlone() {
        noClasses()
                .that().resideInAPackage(APP + ".model..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        APP, APP + ".service..", APP + ".repository..", APP + ".strategy..")
                .because("the model sits at the bottom: every layer uses it, and it uses none of them")
                .allowEmptyShould(true)
                .check(classes());
    }

    @Test
    @DisplayName("every dependency points from the driver toward the model")
    void layersPointOneWay() {
        layeredArchitecture()
                .consideringOnlyDependenciesInLayers()
                .withOptionalLayers(true)
                .layer("Driver").definedBy(APP)
                .layer("Service").definedBy(APP + ".service..")
                .layer("Repository").definedBy(APP + ".repository..")
                .layer("Strategy").definedBy(APP + ".strategy..")
                .layer("Model").definedBy(APP + ".model..")
                .layer("Exception").definedBy(APP + ".exception..")
                .whereLayer("Driver").mayNotBeAccessedByAnyLayer()
                .whereLayer("Service").mayOnlyBeAccessedByLayers("Driver")
                .whereLayer("Repository").mayOnlyAccessLayers("Model", "Exception")
                .whereLayer("Strategy").mayOnlyAccessLayers("Model", "Exception")
                .whereLayer("Model").mayOnlyAccessLayers("Exception")
                .whereLayer("Exception").mayNotAccessAnyLayer()
                .check(classes());
    }

    private static JavaClasses classes() {
        return new ClassFileImporter().importPackages(APP);
    }

    private static void assertLivesIn(String layer, String... simpleNames) {
        for (String name : simpleNames) {
            try {
                Class.forName(APP + "." + layer + "." + name);
            } catch (ClassNotFoundException e) {
                fail("Move " + name + " into the package " + APP + "." + layer
                        + " (the file dailygrind/waitlist/" + layer + "/" + name + ".java)");
            }
        }
    }
}
