package dailygrind.stamps;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class StressDesignCheckTest {
    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.stamps.StampCounterStressTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named StampCounterStressTest");
        }
    }

    private static JavaClasses imported() {
        return new ClassFileImporter().importPackagesOf(Counters.class);
    }

    @Test
    @DisplayName("Your stress test starts its tills together with a CountDownLatch")
    void startsWithALatch() {
        yourTests();
        classes().that().haveSimpleName("StampCounterStressTest")
                .should().dependOnClassesThat().areAssignableTo(CountDownLatch.class)
                .because("a starting gate makes the tills really overlap")
                .check(imported());
    }

    @Test
    @DisplayName("Your tests use Counters.counter() and never name AtomicStampCounter")
    void testsUseTheSeam() {
        yourTests();
        JavaClasses classes = imported();
        classes().that().haveSimpleName("StampCounterStressTest")
                .should().dependOnClassesThat().haveSimpleName("Counters")
                .because("that is how the checks swap in broken counters")
                .check(classes);
        noClasses().that().haveSimpleName("StampCounterStressTest")
                .should().dependOnClassesThat().haveSimpleName("AtomicStampCounter")
                .because("tests written against the StampCounter interface can check any counter")
                .check(classes);
    }

    @Test
    @DisplayName("Each of your tests has a display name that reads like a sentence")
    void testsHaveReadableNames() {
        for (Method method : yourTests().getDeclaredMethods()) {
            boolean isTest =
                    method.isAnnotationPresent(Test.class)
                            || method.isAnnotationPresent(RepeatedTest.class);
            DisplayName name = method.getAnnotation(DisplayName.class);
            boolean readable = name != null && name.value().trim().contains(" ");
            assertTrue(
                    !isTest || readable,
                    method.getName() + " needs a DisplayName that says what it checks, such as:"
                            + " eight tills adding stamps at once lose none of them");
        }
    }
}
