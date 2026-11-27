package dailygrind.machine;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MachineStateDesignTest {
    private static final List<String> MODES = List.of("Idle", "Brewing", "OutOfWater");

    @Test
    @DisplayName("Idle, Brewing and OutOfWater each implement MachineState")
    void modesImplementTheStateInterface() {
        for (String mode : MODES) {
            assertTrue(MachineState.class.isAssignableFrom(mode(mode)), mode + " must implement MachineState");
        }
    }

    @Test
    @DisplayName("CoffeeMachine keeps its current mode in a MachineState field")
    void holdsTheCurrentMode() {
        boolean holdsMode = Arrays.stream(CoffeeMachine.class.getDeclaredFields())
                .anyMatch(field -> field.getType() == MachineState.class);
        assertTrue(holdsMode, "Give CoffeeMachine a MachineState field that holds the current mode");
    }

    @Test
    @DisplayName("CoffeeMachine has no status enum left")
    void noStatusEnum() {
        boolean nestedEnum = Arrays.stream(CoffeeMachine.class.getDeclaredClasses()).anyMatch(Class::isEnum);
        boolean enumField = Arrays.stream(CoffeeMachine.class.getDeclaredFields())
                .anyMatch(field -> field.getType().isEnum());
        assertFalse(nestedEnum || enumField, "Delete the Status enum: the mode objects replace it");
    }

    @Test
    @DisplayName("CoffeeMachine names no mode except Idle, the one it starts in")
    void modesPickTheNextMode() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(CoffeeMachine.class);
        noClasses()
                .that().haveSimpleName("CoffeeMachine")
                .should().dependOnClassesThat().haveNameMatching("dailygrind\\.machine\\.(Brewing|OutOfWater)")
                .because("each mode returns the next mode, so CoffeeMachine never needs to name it")
                .check(classes);
    }

    @Test
    @DisplayName("the modes keep no mutable fields")
    void modesKeepNoMutableFields() {
        for (String mode : MODES) {
            for (Field field : mode(mode).getDeclaredFields()) {
                assertTrue(
                        Modifier.isFinal(field.getModifiers()),
                        "Make " + mode + "." + field.getName() + " final: the machine's data lives in WaterTank");
            }
        }
    }

    private static Class<?> mode(String name) {
        try {
            return Class.forName("dailygrind.machine." + name);
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + name + " in the dailygrind.machine package");
        }
    }
}
