package dailygrind.discounts;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class NullObjectDesignTest {
    @Test
    @DisplayName("NoDiscount implements Discount")
    void implementsDiscount() {
        assertTrue(Discount.class.isAssignableFrom(noDiscountClass()), "NoDiscount must implement Discount, so it can stand in for one");
    }

    @Test
    @DisplayName("Checkout and Receipt never mention NoDiscount, so they treat every discount the same")
    void noSpecialCase() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Checkout.class);
        noClasses()
                .that().haveSimpleName("Checkout")
                .or().haveSimpleName("Receipt")
                .should().dependOnClassesThat().haveSimpleName("NoDiscount")
                .because("checking for NoDiscount is the null check again under another name")
                .check(classes);
    }

    @Test
    @DisplayName("NoDiscount keeps no mutable state")
    void noMutableState() {
        for (Field field : noDiscountClass().getDeclaredFields()) {
            assertTrue(Modifier.isFinal(field.getModifiers()), "Make NoDiscount." + field.getName() + " final: a null object should never change");
        }
    }

    private static Class<?> noDiscountClass() {
        try {
            return Class.forName("dailygrind.discounts.NoDiscount");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named NoDiscount in the dailygrind.discounts package");
        }
    }
}
