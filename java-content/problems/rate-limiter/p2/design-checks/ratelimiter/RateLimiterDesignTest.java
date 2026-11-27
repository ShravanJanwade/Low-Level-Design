package ratelimiter;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.time.Instant;
import java.util.Timer;
import java.util.concurrent.Executor;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class RateLimiterDesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    /** The demo, and the classes nested in it, may start threads to show the limiter at work. */
    private static final String DEMO = "ratelimiter\\.Main(\\$.*)?";

    @Test
    @DisplayName("No class in ratelimiter reads the system time itself: time comes from the Clock")
    void timeComesFromTheClock() {
        noClasses()
                .that().resideInAPackage("ratelimiter..")
                .and().haveNameNotMatching(TESTS)
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(System.class, "nanoTime")
                .because("tests move a manual clock forward instead of sleeping")
                .check(limiterClasses());
    }

    @Test
    @DisplayName("Limiters refill lazily: no class but Main uses threads, timers or executors")
    void refillsLazily() {
        noClasses()
                .that().resideInAPackage("ratelimiter..")
                .and().haveNameNotMatching(TESTS)
                .and().haveNameNotMatching(DEMO)
                .should().dependOnClassesThat().areAssignableTo(Thread.class)
                .orShould().dependOnClassesThat().areAssignableTo(Timer.class)
                .orShould().dependOnClassesThat().areAssignableTo(Executor.class)
                .because("a bucket can work out what it has earned from the clock on each request")
                .check(limiterClasses());
    }

    @Test
    @DisplayName("No class in ratelimiter has a public instance field")
    void noPublicFields() {
        fields().that().areDeclaredInClassesThat().resideInAPackage("ratelimiter..")
                .and().areDeclaredInClassesThat().haveNameNotMatching(TESTS)
                .and().areNotStatic()
                .should().notBePublic()
                .because("tokens and counters change only through the limiter's own methods")
                .allowEmptyShould(true)
                .check(limiterClasses());
    }

    @Test
    @DisplayName("RateLimiter never depends on a class that implements Limiter")
    void rateLimiterKnowsOnlyTheInterfaces() {
        noClasses()
                .that().haveSimpleName("RateLimiter")
                .should().dependOnClassesThat().implement(Limiter.class)
                .because("a new algorithm should be a new class and a new policy,"
                        + " with no edit to RateLimiter")
                .check(limiterClasses());
    }

    private static JavaClasses limiterClasses() {
        return new ClassFileImporter().importPackagesOf(TokenBucket.class);
    }
}
