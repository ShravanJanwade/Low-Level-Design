package dailygrind.parking;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;

@DisplayName("Design checks")
class TestDesignCheckTest {
    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.parking.ParkingFeeCalculatorTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named ParkingFeeCalculatorTest");
        }
    }

    @Test
    @DisplayName("Your tests get the calculator from ParkingFees.calculator()")
    void testsUseTheSeam() {
        yourTests();
        JavaClasses classes = new ClassFileImporter().importPackagesOf(ParkingFees.class);
        classes().that().haveSimpleName("ParkingFeeCalculatorTest")
                .should().dependOnClassesThat().haveSimpleName("ParkingFees")
                .because("that is how the checks swap in other calculators")
                .check(classes);
    }

    @Test
    @DisplayName("Your tests use the ParkingFeeCalculator interface, not StandardParkingFees")
    void testsUseTheInterface() {
        yourTests();
        JavaClasses classes = new ClassFileImporter().importPackagesOf(ParkingFees.class);
        noClasses().that().haveSimpleName("ParkingFeeCalculatorTest")
                .should().dependOnClassesThat().haveSimpleName("StandardParkingFees")
                .because("tests written against the interface can check any calculator")
                .check(classes);
    }

    @Test
    @DisplayName("Each of your tests has a display name that reads like a sentence")
    void testsHaveReadableNames() {
        for (Method method : yourTests().getDeclaredMethods()) {
            boolean isTest =
                    method.isAnnotationPresent(Test.class)
                            || method.isAnnotationPresent(ParameterizedTest.class);
            DisplayName name = method.getAnnotation(DisplayName.class);
            boolean readable = name != null && name.value().trim().contains(" ");
            assertTrue(
                    !isTest || readable,
                    method.getName() + " needs a DisplayName that says what it checks,"
                            + " such as: a 30-minute stay is free");
        }
    }
}
