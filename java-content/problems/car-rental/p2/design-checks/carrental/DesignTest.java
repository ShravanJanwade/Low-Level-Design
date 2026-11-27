package carrental;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import carrental.charge.Charge;
import carrental.service.RentalService;
import carrental.strategy.PricingStrategy;
import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaConstructor;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("carrental");

    @Test
    @DisplayName("RentalService depends only on the PricingStrategy interface, never on a concrete pricing rule")
    void serviceNamesOnlyTheInterface() {
        noClasses()
                .that().haveSimpleName("RentalService")
                .should().dependOnClassesThat().implement(PricingStrategy.class)
                .because("Main chooses the prices, so a new rate plan never edits RentalService")
                .check(classes);
    }

    @Test
    @DisplayName("RentalService keeps every field private")
    void fieldsArePrivate() {
        for (Field field : RentalService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the service may change who has which car");
        }
    }

    @Test
    @DisplayName("add-ons are decorators: some Charge takes the Charge it wraps in its constructor")
    void addOnsAreDecorators() {
        List<String> decorators = new ArrayList<>();
        for (JavaClass type : classes) {
            if (!type.isInterface() && type.isAssignableTo(Charge.class) && wrapsACharge(type)) {
                decorators.add(type.getSimpleName());
            }
        }
        assertFalse(decorators.isEmpty(),
                "Write each add-on as a Charge that receives the Charge it wraps in its constructor");
    }

    private static boolean wrapsACharge(JavaClass type) {
        for (JavaConstructor constructor : type.getConstructors()) {
            for (JavaClass parameter : constructor.getRawParameterTypes()) {
                if (parameter.isEquivalentTo(Charge.class)) {
                    return true;
                }
            }
        }
        return false;
    }
}
