package dailygrind.checkout;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CheckoutDesignTest {
    @Test
    @DisplayName("Kiosk places orders through a CheckoutFacade field")
    void kioskHoldsTheFacade() {
        boolean holdsFacade = Arrays.stream(Kiosk.class.getDeclaredFields())
                .anyMatch(field -> field.getType() == CheckoutFacade.class);
        assertTrue(holdsFacade, "Give Kiosk a CheckoutFacade field and pass the facade to its constructor");
    }

    @Test
    @DisplayName("Kiosk no longer talks to Inventory, PaymentGateway or Notifier")
    void kioskSkipsTheSubsystem() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Kiosk.class);
        noClasses()
                .that().haveSimpleName("Kiosk")
                .should().dependOnClassesThat().haveNameMatching("dailygrind\\.checkout\\.(Inventory|PaymentGateway|Notifier)")
                .because("the kiosk should know one class, the facade, and let it run the steps")
                .check(classes);
    }

    @Test
    @DisplayName("CheckoutFacade keeps the inventory, payments and notifier in final fields")
    void facadeHoldsItsParts() {
        List<Class<?>> parts = List.of(Inventory.class, PaymentGateway.class, Notifier.class);
        for (Class<?> part : parts) {
            Field field = Arrays.stream(CheckoutFacade.class.getDeclaredFields())
                    .filter(f -> f.getType() == part)
                    .findFirst()
                    .orElse(null);
            assertTrue(field != null, "CheckoutFacade needs a field of type " + part.getSimpleName());
            assertTrue(Modifier.isFinal(field.getModifiers()), "Make the " + part.getSimpleName() + " field final");
        }
    }
}
