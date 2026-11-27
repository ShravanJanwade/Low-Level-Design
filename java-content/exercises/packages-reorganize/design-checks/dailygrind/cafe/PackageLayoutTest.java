package dailygrind.cafe;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.Source;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class PackageLayoutTest {
    private static final String APP = "dailygrind.cafe";

    @Test
    @DisplayName("Order lives in the model package")
    void model() {
        assertLivesIn("model", "Order");
    }

    @Test
    @DisplayName("OrderRepository and InMemoryOrderRepository live in the repository package")
    void repository() {
        assertLivesIn("repository", "OrderRepository", "InMemoryOrderRepository");
    }

    @Test
    @DisplayName("PricingStrategy and LoyaltyPricing live in the strategy package")
    void strategy() {
        assertLivesIn("strategy", "PricingStrategy", "LoyaltyPricing");
    }

    @Test
    @DisplayName("OrderService lives in the service package")
    void service() {
        assertLivesIn("service", "OrderService");
    }

    @Test
    @DisplayName("OrderNotFoundException lives in the exception package")
    void exception() {
        assertLivesIn("exception", "OrderNotFoundException");
    }

    @Test
    @DisplayName("every top-level class has a file of its own")
    void oneClassPerFile() {
        for (JavaClass type : new ClassFileImporter().importPackages(APP)) {
            if (!type.isTopLevelClass() || type.getSimpleName().endsWith("Test")) {
                continue;
            }
            String file = type.getSource().flatMap(Source::getFileName).orElse("an unknown file");
            String expected = type.getSimpleName() + ".java";
            assertEquals(expected, file, "Move " + type.getSimpleName() + " out of " + file + " into its own file, " + expected);
        }
    }

    @Test
    @DisplayName("the model depends on no other package of the app")
    void modelStandsAlone() {
        JavaClasses classes = new ClassFileImporter().importPackages(APP);
        noClasses()
                .that().resideInAPackage(APP + ".model..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        APP + ".service..", APP + ".repository..", APP + ".strategy..")
                .because("the model sits at the center: other packages use it, and it uses none of them")
                .check(classes);
    }

    private static void assertLivesIn(String layer, String... simpleNames) {
        for (String name : simpleNames) {
            try {
                Class.forName(APP + "." + layer + "." + name);
            } catch (ClassNotFoundException e) {
                fail("Move " + name + " into the package " + APP + "." + layer
                        + " (the file dailygrind/cafe/" + layer + "/" + name + ".java)");
            }
        }
    }
}
