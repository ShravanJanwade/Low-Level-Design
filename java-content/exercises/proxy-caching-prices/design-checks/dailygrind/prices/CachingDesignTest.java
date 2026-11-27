package dailygrind.prices;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.time.Clock;
import java.time.Instant;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CachingDesignTest {
    @Test
    @DisplayName("CachingPriceService implements PriceService")
    void implementsPriceService() {
        assertTrue(
                PriceService.class.isAssignableFrom(cachingClass()),
                "CachingPriceService must implement PriceService, so callers cannot tell it from the real service");
    }

    @Test
    @DisplayName("CachingPriceService holds the PriceService interface, not SupplierPriceService")
    void holdsTheInterface() {
        assertTrue(hasFieldOfType(PriceService.class), "Keep the real service in a field of type PriceService");
        assertFalse(
                hasFieldOfType(SupplierPriceService.class),
                "Type the field as PriceService, so the proxy can stand in front of any price service");
    }

    @Test
    @DisplayName("CachingPriceService reads the time from its injected Clock")
    void usesTheInjectedClock() {
        assertTrue(hasFieldOfType(Clock.class), "Keep the Clock from the constructor in a field and ask it for the time");
        JavaClasses classes = new ClassFileImporter().importPackagesOf(PriceService.class);
        noClasses()
                .that().haveSimpleName("CachingPriceService")
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .because("tests move the injected clock forward; the system clock would make them slow or flaky")
                .check(classes);
    }

    private static boolean hasFieldOfType(Class<?> type) {
        return Arrays.stream(cachingClass().getDeclaredFields()).anyMatch(field -> field.getType() == type);
    }

    private static Class<?> cachingClass() {
        try {
            return Class.forName("dailygrind.prices.CachingPriceService");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named CachingPriceService in the dailygrind.prices package");
        }
    }
}
