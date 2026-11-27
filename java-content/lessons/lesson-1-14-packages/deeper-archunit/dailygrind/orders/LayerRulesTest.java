package dailygrind.orders;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Package rules")
class LayerRulesTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("dailygrind.orders");

    @Test
    @DisplayName("the model depends on no other package of the app")
    void modelStandsAlone() {
        noClasses()
                .that().resideInAPackage("..model..")
                .should().dependOnClassesThat().resideInAnyPackage("..service..", "..repository..", "..strategy..")
                .check(classes);
    }

    @Test
    @DisplayName("repositories and strategies never call the service")
    void nothingBelowUsesTheService() {
        noClasses()
                .that().resideInAnyPackage("..repository..", "..strategy..")
                .should().dependOnClassesThat().resideInAPackage("..service..")
                .check(classes);
    }
}
