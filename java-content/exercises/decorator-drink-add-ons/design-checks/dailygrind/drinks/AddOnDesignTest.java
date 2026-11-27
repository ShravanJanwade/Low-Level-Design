package dailygrind.drinks;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class AddOnDesignTest {
    private static final List<String> ADD_ONS = List.of("ExtraShot", "CaramelDrizzle", "StaffDiscount");

    @Test
    @DisplayName("ExtraShot, CaramelDrizzle and StaffDiscount extend AddOn")
    void addOnsExtendAddOn() {
        for (String name : ADD_ONS) {
            assertTrue(
                    AddOn.class.isAssignableFrom(addOnClass(name)),
                    name + " should extend AddOn, so it is a Drink that wraps a Drink");
        }
    }

    @Test
    @DisplayName("add-ons depend on the Drink interface, not on Espresso or Latte")
    void addOnsDependOnTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(AddOn.class);
        noClasses()
                .that().areAssignableTo(AddOn.class)
                .should().dependOnClassesThat().haveNameMatching("dailygrind\\.drinks\\.(Espresso|Latte)")
                .because("an add-on must wrap any drink, including another add-on")
                .check(classes);
    }

    @Test
    @DisplayName("add-ons keep no mutable state")
    void addOnsKeepNoMutableState() {
        for (String name : ADD_ONS) {
            for (Field field : addOnClass(name).getDeclaredFields()) {
                assertTrue(
                        Modifier.isFinal(field.getModifiers()),
                        "Make " + name + "." + field.getName() + " final: one add-on may sit inside many orders");
            }
        }
    }

    private static Class<?> addOnClass(String name) {
        try {
            return Class.forName("dailygrind.drinks." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + name + " in the dailygrind.drinks package");
        }
    }
}
