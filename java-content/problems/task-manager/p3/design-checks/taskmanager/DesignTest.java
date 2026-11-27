package taskmanager;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import taskmanager.command.TaskCommand;
import taskmanager.service.TaskManager;

@DisplayName("Design checks")
class DesignTest {
    private static final JavaClasses CLASSES = new ClassFileImporter().importPackages("taskmanager");

    @Test
    @DisplayName("TaskManager keeps every field private")
    void fieldsArePrivate() {
        for (Field field : TaskManager.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only TaskManager may change a task");
        }
    }

    @Test
    @DisplayName("no class reads the system clock: every time comes from the injected Clock")
    void noSystemClock() {
        noClasses()
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(LocalDate.class, "now")
                .orShould().callMethod(LocalDateTime.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .because("tests and the demo control time with a ManualClock")
                .check(CLASSES);
    }

    @Test
    @DisplayName("TaskManager makes its changes through TaskCommand objects")
    void changesAreCommands() {
        classes()
                .that().haveSimpleName("TaskManager")
                .should().dependOnClassesThat().areAssignableTo(TaskCommand.class)
                .because("each change is a TaskCommand, so it can be undone, redone and logged in one place")
                .check(CLASSES);
    }
}
