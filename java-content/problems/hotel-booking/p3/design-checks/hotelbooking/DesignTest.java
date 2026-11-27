package hotelbooking;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import hotelbooking.service.Hotel;
import hotelbooking.strategy.CancellationPolicy;
import hotelbooking.strategy.PricingPolicy;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("hotelbooking");

    @Test
    @DisplayName("Hotel depends only on the PricingPolicy and CancellationPolicy interfaces, never on a concrete rule")
    void hotelNamesOnlyTheInterface() {
        noClasses()
                .that().haveSimpleName("Hotel")
                .should().dependOnClassesThat().implement(PricingPolicy.class)
                .orShould().dependOnClassesThat().implement(CancellationPolicy.class)
                .because("Main chooses the prices and the refunds, so a new policy never edits Hotel")
                .check(classes);
    }

    @Test
    @DisplayName("Hotel keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Hotel.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the hotel may change who has booked which nights");
        }
    }
}
