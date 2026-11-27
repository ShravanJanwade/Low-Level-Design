package onlineauction;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import onlineauction.service.AuctionHouse;
import onlineauction.strategy.IncrementPolicy;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("AuctionHouse depends on the IncrementPolicy interface, never on a concrete policy")
    void houseNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("onlineauction");
        noClasses()
                .that().haveSimpleName("AuctionHouse")
                .should().dependOnClassesThat().implement(IncrementPolicy.class)
                .because("Main chooses the increment rule and injects it, so a new rule never edits AuctionHouse")
                .check(classes);
    }

    @Test
    @DisplayName("AuctionHouse keeps every field private")
    void fieldsArePrivate() {
        for (Field field : AuctionHouse.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only AuctionHouse may change its auctions");
        }
    }

    @Test
    @DisplayName("no class reads the system clock: every time comes from the injected Clock")
    void noSystemClock() {
        JavaClasses classes = new ClassFileImporter().importPackages("onlineauction");
        noClasses()
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(LocalDateTime.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .because("tests and the demo control time with a ManualClock")
                .check(classes);
    }
}
