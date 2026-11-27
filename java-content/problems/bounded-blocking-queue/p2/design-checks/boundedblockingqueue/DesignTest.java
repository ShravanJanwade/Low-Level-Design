package boundedblockingqueue;

import static com.tngtech.archunit.core.domain.JavaClass.Predicates.assignableTo;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAPackage;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.Queue;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.Lock;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in boundedblockingqueue uses a queue from java.util.concurrent: the waiting is yours")
    void noJdkConcurrentQueues() {
        noClasses()
                .that().resideInAPackage("boundedblockingqueue..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat(resideInAPackage("java.util.concurrent").and(assignableTo(Queue.class)))
                .because("this round is about building the waiting yourself, with a lock and two conditions")
                .check(queueClasses());
    }

    @Test
    @DisplayName("BoundedBlockingQueue guards its state with one lock and waits on two Conditions")
    void oneLockTwoConditions() {
        Field[] fields = BoundedBlockingQueue.class.getDeclaredFields();
        long locks = Arrays.stream(fields).filter(f -> Lock.class.isAssignableFrom(f.getType())).count();
        long conditions = Arrays.stream(fields).filter(f -> Condition.class.isAssignableFrom(f.getType())).count();

        assertEquals(1, locks, "give the queue one ReentrantLock field");
        assertEquals(2, conditions, "make two Conditions from the lock: notFull for producers, notEmpty for consumers");
    }

    @Test
    @DisplayName("BoundedBlockingQueue keeps every field private")
    void fieldsArePrivate() {
        for (Field field : BoundedBlockingQueue.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the queue may touch its items and counters");
        }
    }

    private static JavaClasses queueClasses() {
        return new ClassFileImporter().importPackages("boundedblockingqueue");
    }
}
