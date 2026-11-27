package dailygrind.payroll;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class RefactoringDesignTest {
    private static Class<?> payRules() {
        try {
            return Class.forName("dailygrind.payroll.PayRules");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named PayRules in package dailygrind.payroll");
        }
    }

    private static Method weeklyPayCents(Class<?> type) {
        try {
            return type.getMethod("weeklyPayCents", List.class);
        } catch (NoSuchMethodException e) {
            return fail("Give PayRules a public method: long weeklyPayCents(List<Shift> shifts)");
        }
    }

    @Test
    @DisplayName("PayRules works out the weekly pay, exactly as Payroll did")
    void payRulesComputesPay() throws ReflectiveOperationException {
        Class<?> type = payRules();
        Method method = weeklyPayCents(type);
        Object rules = type.getDeclaredConstructor().newInstance();
        List<Shift> week = List.of(new Shift(6, false), new Shift(10, true));
        assertEquals(27_100L, method.invoke(rules, week), "PayRules should pay 27,100 cents");
    }

    @Test
    @DisplayName("Payroll and Payslip both get their numbers from PayRules")
    void callersUsePayRules() {
        payRules();
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Shift.class);
        classes().that().haveSimpleName("Payroll").or().haveSimpleName("Payslip")
                .should().dependOnClassesThat().haveSimpleName("PayRules")
                .because("both screens should ask PayRules instead of keeping their own rules")
                .check(classes);
    }

    @Test
    @DisplayName("Payroll and Payslip keep no copy of the pay arithmetic")
    void noCopiesLeft() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Shift.class);
        noClasses().that().haveSimpleName("Payroll").or().haveSimpleName("Payslip")
                .should().callMethod(Math.class, "min", int.class, int.class)
                .because("the overtime and weekend rules should live only in PayRules")
                .check(classes);
    }

    @Test
    @DisplayName("PayRules gives its numbers names")
    void namedConstants() {
        long constants = 0;
        for (Field field : payRules().getDeclaredFields()) {
            int modifiers = field.getModifiers();
            boolean constant = Modifier.isStatic(modifiers) && Modifier.isFinal(modifiers);
            if (constant && field.getType().isPrimitive()) {
                constants++;
            }
        }
        assertTrue(
                constants >= 3,
                "Name the hourly rate, the regular hours and the weekend bonus as constants");
    }
}
