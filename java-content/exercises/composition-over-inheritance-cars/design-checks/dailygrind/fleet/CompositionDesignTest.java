package dailygrind.fleet;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CompositionDesignTest {
    @Test
    @DisplayName("No class extends Car any more")
    void nothingExtendsCar() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Car.class);
        classes().that().areAssignableTo(Car.class)
                .should().haveSimpleName("Car")
                .because("each engine and tuning should be a part that Car holds, not a subclass")
                .check(classes);
    }

    @Test
    @DisplayName("Car is a concrete final class")
    void carIsFinal() {
        int modifiers = Car.class.getModifiers();
        assertFalse(Modifier.isAbstract(modifiers), "Car should no longer be abstract");
        assertTrue(Modifier.isFinal(modifiers), "Make Car final: it is built from parts, not extended");
    }

    @Test
    @DisplayName("Car holds an Engine interface and a Tuning enum in private final fields")
    void carHoldsItsParts() {
        boolean engine = false;
        boolean tuning = false;
        for (Field field : Car.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            boolean privateFinal = Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers);
            Class<?> type = field.getType();
            engine |= privateFinal && type.getSimpleName().equals("Engine") && type.isInterface();
            tuning |= privateFinal && type.getSimpleName().equals("Tuning") && type.isEnum();
        }
        assertTrue(engine, "Give Car a private final field of the interface type Engine");
        assertTrue(tuning, "Give Car a private final field of the enum type Tuning");
    }
}
