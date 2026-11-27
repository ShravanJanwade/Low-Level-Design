package threadpool;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.FutureTask;
import java.util.concurrent.ThreadPoolExecutor;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import threadpool.policy.RejectionPolicy;
import threadpool.pool.SimpleThreadPool;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in threadpool uses ThreadPoolExecutor, Executors or ForkJoinPool: the workers are your own")
    void noJdkThreadPools() {
        noClasses()
                .that().resideInAPackage("threadpool..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().areAssignableTo(ThreadPoolExecutor.class)
                .orShould().dependOnClassesThat().areAssignableTo(Executors.class)
                .orShould().dependOnClassesThat().areAssignableTo(ForkJoinPool.class)
                .because("this round is about building the pool yourself from threads and a queue")
                .check(poolClasses());
    }

    @Test
    @DisplayName("No class in threadpool uses FutureTask or CompletableFuture: the future is your own")
    void noJdkFutures() {
        noClasses()
                .that().resideInAPackage("threadpool..")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().areAssignableTo(FutureTask.class)
                .orShould().dependOnClassesThat().areAssignableTo(CompletableFuture.class)
                .because("part 2 is about storing a result and waking every thread that waits for it")
                .check(poolClasses());
    }

    @Test
    @DisplayName("SimpleThreadPool depends only on the RejectionPolicy interface, never on a concrete policy")
    void poolKnowsOnlyThePolicyInterface() {
        noClasses()
                .that().haveSimpleName("SimpleThreadPool")
                .should().dependOnClassesThat().implement(RejectionPolicy.class)
                .because("the caller chooses the policy, so a new policy never edits the pool")
                .check(poolClasses());
    }

    @Test
    @DisplayName("SimpleThreadPool keeps every field private")
    void fieldsArePrivate() {
        for (Field field : SimpleThreadPool.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the pool may touch its queue and workers");
        }
    }

    private static JavaClasses poolClasses() {
        return new ClassFileImporter().importPackages("threadpool");
    }
}
