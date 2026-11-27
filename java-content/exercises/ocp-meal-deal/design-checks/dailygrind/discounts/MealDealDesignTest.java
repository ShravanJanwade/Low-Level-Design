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
class MealDealDesignTest {
    @Test
    @DisplayName("MealDealDiscount implements Discount, so Checkout can use it without knowing it exists")
    void implementsDiscount() {
        assertTrue(
                Discount.class.isAssignableFrom(mealDealClass()),
                "MealDealDiscount must implement the Discount interface");
    }

    @Test
    @DisplayName("Checkout depends on the Discount interface, not on concrete discounts")
    void checkoutDependsOnTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Checkout.class);
        noClasses().that().haveSimpleName("Checkout")
                .should().dependOnClassesThat().implement(Discount.class)
                .because("Checkout should work with any discount, including ones written later")
                .check(classes);
    }

    @Test
    @DisplayName("MealDealDiscount keeps no mutable state")
    void keepsNoMutableState() {
        for (Field field : mealDealClass().getDeclaredFields()) {
            assertTrue(
                    Modifier.isFinal(field.getModifiers()),
                    "Make the field '" + field.getName() + "' final: one discount object serves every order");
        }
    }

    private static Class<?> mealDealClass() {
        try {
            return Class.forName("dailygrind.discounts.MealDealDiscount");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named MealDealDiscount in the dailygrind.discounts package");
        }
    }
}
