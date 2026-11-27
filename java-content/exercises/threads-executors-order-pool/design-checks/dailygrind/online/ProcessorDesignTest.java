package dailygrind.online;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.concurrent.ExecutorService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ProcessorDesignTest {
    private static final JavaClasses CLASSES =
            new ClassFileImporter().importPackagesOf(OrderProcessor.class);

    @Test
    @DisplayName("OrderProcessor keeps its pool in a private final ExecutorService field")
    void keepsAPool() {
        boolean found = false;
        for (Field field : OrderProcessor.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            if (ExecutorService.class.isAssignableFrom(field.getType())
                    && Modifier.isPrivate(modifiers)
                    && Modifier.isFinal(modifiers)) {
                found = true;
            }
        }
        assertTrue(found, "Create the pool once, in the constructor, and keep it in a private final field");
    }

    @Test
    @DisplayName("OrderProcessor never starts a Thread itself; the pool owns its threads")
    void startsNoThreads() {
        noClasses().that().haveSimpleName("OrderProcessor")
                .should().callConstructor(Thread.class, Runnable.class)
                .orShould().callMethod(Thread.class, "start")
                .because("submitting tasks to the pool replaces new Thread(...).start()")
                .check(CLASSES);
    }
}
