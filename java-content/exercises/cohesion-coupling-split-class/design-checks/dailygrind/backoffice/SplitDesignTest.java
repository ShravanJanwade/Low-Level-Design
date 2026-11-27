package dailygrind.backoffice;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class SplitDesignTest {
    @Test
    @DisplayName("CafeManager is gone: its two jobs live in Inventory and TipJar")
    void cafeManagerIsGone() {
        try {
            Class.forName("dailygrind.backoffice.CafeManager");
            fail("Delete CafeManager once its stock code is in Inventory and its tip code is in TipJar");
        } catch (ClassNotFoundException expected) {
            // the class was split up and removed
        }
    }

    @Test
    @DisplayName("Inventory and TipJar do not depend on each other")
    void noDependencyBetweenThem() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Inventory.class);
        noClasses().that().haveSimpleName("Inventory")
                .should().dependOnClassesThat().haveSimpleName("TipJar")
                .because("stock and tips change for different reasons")
                .check(classes);
        noClasses().that().haveSimpleName("TipJar")
                .should().dependOnClassesThat().haveSimpleName("Inventory")
                .because("stock and tips change for different reasons")
                .check(classes);
    }

    @Test
    @DisplayName("Inventory keeps no money, and TipJar keeps no stock")
    void eachClassKeepsOnlyItsOwnData() {
        for (Field field : Inventory.class.getDeclaredFields()) {
            assertFalse(field.getType() == long.class, "Inventory counts units; move the cents field '" + field.getName() + "' to TipJar");
        }
        for (Field field : TipJar.class.getDeclaredFields()) {
            assertFalse(Map.class.isAssignableFrom(field.getType()), "TipJar holds tips; move the stock map '" + field.getName() + "' to Inventory");
        }
    }
}
