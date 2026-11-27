package elevator;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import elevator.service.Elevator;
import elevator.service.ElevatorController;
import elevator.strategy.DispatchStrategy;
import elevator.strategy.SchedulingStrategy;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    private static final JavaClasses CLASSES = new ClassFileImporter().importPackages("elevator");

    @Test
    @DisplayName("Elevator depends only on the SchedulingStrategy interface, never on a concrete scheduler")
    void carNamesOnlyTheInterface() {
        noClasses()
                .that().haveSimpleName("Elevator")
                .should().dependOnClassesThat().implement(SchedulingStrategy.class)
                .because("the building picks the scheduler, so a new rule never edits the car")
                .check(CLASSES);
    }

    @Test
    @DisplayName("ElevatorController depends only on the DispatchStrategy interface, never on a concrete dispatcher")
    void controllerNamesOnlyTheInterface() {
        noClasses()
                .that().haveSimpleName("ElevatorController")
                .should().dependOnClassesThat().implement(DispatchStrategy.class)
                .because("Main picks the dispatcher, so a new rule never edits the controller")
                .check(CLASSES);
    }

    @Test
    @DisplayName("Elevator and ElevatorController keep every field private")
    void fieldsArePrivate() {
        for (Class<?> type : new Class<?>[] {Elevator.class, ElevatorController.class}) {
            for (Field field : type.getDeclaredFields()) {
                assertTrue(Modifier.isPrivate(field.getModifiers()), type.getSimpleName() + "." + field.getName() + " should be private");
            }
        }
    }
}
