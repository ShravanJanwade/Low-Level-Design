package eventbus;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import eventbus.bus.EventBus;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.concurrent.Executors;
import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.ThreadPoolExecutor;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in eventbus.bus names an event class: the bus carries any type of event")
    void busKnowsNoEvents() {
        noClasses()
                .that().resideInAPackage("eventbus.bus..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().resideInAPackage("eventbus.events..")
                .because("publishers and subscribers agree on event types; the bus in between stays generic")
                .check(busClasses());
    }

    @Test
    @DisplayName("No class in eventbus.bus starts threads or builds executors: the executor is injected")
    void executorIsInjected() {
        noClasses()
                .that().resideInAPackage("eventbus.bus..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().areAssignableTo(Thread.class)
                .orShould().dependOnClassesThat().belongToAnyOf(Executors.class)
                .orShould().dependOnClassesThat().areAssignableTo(ThreadPoolExecutor.class)
                .orShould().dependOnClassesThat().areAssignableTo(ForkJoinPool.class)
                .because("the caller decides where deliveries run, and tests pass an executor they control")
                .check(busClasses());
    }

    @Test
    @DisplayName("EventBus keeps every field private")
    void fieldsArePrivate() {
        for (Field field : EventBus.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the bus may change who is subscribed");
        }
    }

    private static JavaClasses busClasses() {
        return new ClassFileImporter().importPackages("eventbus");
    }
}
