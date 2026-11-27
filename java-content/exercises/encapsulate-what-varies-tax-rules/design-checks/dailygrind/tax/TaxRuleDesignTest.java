package dailygrind.tax;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class TaxRuleDesignTest {
    @Test
    @DisplayName("Checkout keeps a TaxRule, not a country code")
    void checkoutHoldsARule() {
        List<Field> fields = Arrays.stream(Checkout.class.getDeclaredFields())
                .filter(field -> !Modifier.isStatic(field.getModifiers()))
                .toList();
        assertTrue(
                fields.stream().anyMatch(field -> field.getType() == TaxRule.class),
                "Give Checkout a private final TaxRule field");
        assertFalse(
                fields.stream().anyMatch(field -> field.getType() == String.class),
                "Checkout should not keep the country code: look the rule up once and keep the rule");
    }

    @Test
    @DisplayName("Checkout depends on the TaxRule interface, not on concrete rules")
    void checkoutKnowsOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Checkout.class);
        noClasses().that().haveSimpleName("Checkout")
                .should().dependOnClassesThat().implement(TaxRule.class)
                .because("each country's rule should plug into Checkout through the TaxRule interface")
                .check(classes);
    }

    @Test
    @DisplayName("any TaxRule plugs into Checkout through its constructor")
    void anyRulePlugsIn() {
        TaxRule oneCent = new TaxRule() {
            @Override
            public long taxCents(long shelfPriceCents) {
                return 1;
            }

            @Override
            public long totalCents(long shelfPriceCents) {
                return shelfPriceCents + 1;
            }

            @Override
            public String label() {
                return "test tax";
            }
        };
        Checkout checkout = checkoutWith(oneCent);
        assertEquals(1_001, checkout.totalCents(1_000));
        assertEquals("test tax: 1 cents", checkout.taxLine(1_000));
    }

    /** Builds a Checkout around any rule, by reflection, so this file compiles before the constructor exists. */
    private static Checkout checkoutWith(TaxRule rule) {
        try {
            return Checkout.class.getConstructor(TaxRule.class).newInstance(rule);
        } catch (NoSuchMethodException e) {
            return fail("Give Checkout a public constructor that takes a TaxRule");
        } catch (ReflectiveOperationException e) {
            return fail("Creating a Checkout with a TaxRule failed: " + e.getCause());
        }
    }
}
