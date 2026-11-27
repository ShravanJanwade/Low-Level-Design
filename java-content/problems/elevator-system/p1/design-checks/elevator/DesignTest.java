package elevator;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import elevator.service.Elevator;
import elevator.strategy.SchedulingStrategy;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Elevator depends only on the SchedulingStrategy interface, never on a concrete scheduler")
    void carNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("elevator");
        noClasses()
                .that().haveSimpleName("Elevator")
                .should().dependOnClassesThat().implement(SchedulingStrategy.class)
                .because("the building picks the scheduler, so a new rule never edits the car")
                .check(classes);
    }

    @Test
    @DisplayName("Elevator keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Elevator.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()), field.getName() + " should be private");
        }
    }
}
