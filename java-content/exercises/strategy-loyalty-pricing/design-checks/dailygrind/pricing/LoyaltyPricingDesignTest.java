package dailygrind.pricing;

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
class LoyaltyPricingDesignTest {
    @Test
    @DisplayName("LoyaltyPricing implements PricingStrategy")
    void implementsTheStrategyInterface() {
        assertTrue(
                PricingStrategy.class.isAssignableFrom(loyaltyPricingClass()),
                "LoyaltyPricing must implement PricingStrategy, so Checkout can use it without knowing it exists");
    }

    @Test
    @DisplayName("Checkout depends on the PricingStrategy interface, not on concrete pricing classes")
    void checkoutDependsOnTheAbstraction() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Checkout.class);
        noClasses()
                .that().haveSimpleName("Checkout")
                .should().dependOnClassesThat().implement(PricingStrategy.class)
                .because("Checkout should work with any pricing rule, including ones written later")
                .check(classes);
    }

    @Test
    @DisplayName("LoyaltyPricing keeps no mutable state")
    void keepsNoMutableState() {
        for (Field field : loyaltyPricingClass().getDeclaredFields()) {
            assertTrue(
                    Modifier.isFinal(field.getModifiers()),
                    "Make the field '" + field.getName() + "' final: one strategy object may serve many orders");
        }
    }

    private static Class<?> loyaltyPricingClass() {
        try {
            return Class.forName("dailygrind.pricing.LoyaltyPricing");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named LoyaltyPricing in the dailygrind.pricing package");
        }
    }
}
