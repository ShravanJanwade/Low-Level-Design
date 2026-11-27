package dailygrind.sales;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Phaser;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.LongAdder;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CounterDesignTest {
    private static final Set<Class<?>> ATOMIC_COUNTERS =
            Set.of(AtomicInteger.class, AtomicLong.class, LongAdder.class);

    private static JavaClasses imported() {
        try {
            Class.forName("dailygrind.sales.CupCounterTest");
        } catch (ClassNotFoundException e) {
            fail("Keep your tests in a class named CupCounterTest");
        }
        return new ClassFileImporter().importPackagesOf(TillCounter.class);
    }

    @Test
    @DisplayName("TillCounter makes record() atomic: an atomic counter field, or synchronized record() and total()")
    void recordIsAtomic() throws NoSuchMethodException {
        boolean volatileCount = false;
        for (Field field : TillCounter.class.getDeclaredFields()) {
            if (ATOMIC_COUNTERS.contains(field.getType())) {
                return;
            }
            volatileCount |= Modifier.isVolatile(field.getModifiers());
        }
        boolean recordLocked = isSynchronized(TillCounter.class.getMethod("record"));
        boolean totalLocked = isSynchronized(TillCounter.class.getMethod("total"));
        assertTrue(
                recordLocked,
                "cups++ is a read, an add and a write. Make record() one atomic step with an"
                        + " AtomicInteger, or mark record() and total() synchronized.");
        assertTrue(
                totalLocked || volatileCount,
                "record() is synchronized; make total() synchronized too, or another till may"
                        + " read a stale count.");
    }

    @Test
    @DisplayName("Your tests get their counters from Counters.newCounter()")
    void testsUseTheSeam() {
        classes().that().haveSimpleName("CupCounterTest")
                .should().dependOnClassesThat().haveSimpleName("Counters")
                .because("that is how the checks swap in other counters")
                .check(imported());
    }

    @Test
    @DisplayName("Your tests start their threads together with a CountDownLatch, CyclicBarrier or Phaser")
    void testsStartThreadsTogether() {
        classes().that().haveSimpleName("CupCounterTest")
                .should().dependOnClassesThat().belongToAnyOf(CountDownLatch.class, CyclicBarrier.class, Phaser.class)
                .because("threads released together overlap, which is what exposes a race")
                .check(imported());
    }

    private static boolean isSynchronized(Method method) {
        return Modifier.isSynchronized(method.getModifiers());
    }
}
