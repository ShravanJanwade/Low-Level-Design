package dailygrind.library;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class TestDesignCheckTest {
    private final JavaClasses classes = new ClassFileImporter().importPackagesOf(Libraries.class);

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.library.LibraryTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named LibraryTest");
        }
    }

    @Test
    @DisplayName("Your tests and driver open the library with Libraries.open, never StandardLibrary")
    void openThroughTheSeam() {
        yourTests();
        noClasses()
                .that().haveSimpleName("LibraryTest")
                .or().haveSimpleName("Main")
                .should().dependOnClassesThat().haveSimpleName("StandardLibrary")
                .because("that is how the checks swap in other libraries")
                .check(classes);
    }

    @Test
    @DisplayName("Your tests and driver never read the real clock or sleep")
    void noRealTime() {
        yourTests();
        noClasses()
                .that().haveSimpleName("LibraryTest")
                .or().haveSimpleName("Main")
                .should().callMethod(Clock.class, "systemDefaultZone")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(LocalDate.class, "now")
                .orShould().callMethod(LocalDateTime.class, "now")
                .orShould().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(Thread.class, "sleep", long.class)
                .because("a FakeClock makes every run the same, and moves time in no time")
                .check(classes);
    }

    @Test
    @DisplayName("Each of your tests has a display name that reads like a sentence")
    void testsHaveReadableNames() {
        for (Method method : yourTests().getDeclaredMethods()) {
            boolean isTest = method.isAnnotationPresent(Test.class);
            DisplayName name = method.getAnnotation(DisplayName.class);
            boolean readable = name != null && name.value().trim().contains(" ");
            assertTrue(
                    !isTest || readable,
                    method.getName()
                            + " needs a DisplayName that says what it checks, such as:"
                            + " a book returned on its due date costs nothing");
        }
    }
}
