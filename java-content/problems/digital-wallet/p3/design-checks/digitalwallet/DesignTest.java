package digitalwallet;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import digitalwallet.repository.TransactionLog;
import digitalwallet.service.Wallet;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Wallet depends on the TransactionLog interface, never on a concrete log")
    void walletNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("digitalwallet");
        noClasses()
                .that().haveSimpleName("Wallet")
                .should().dependOnClassesThat().implement(TransactionLog.class)
                .because("Main chooses the log and injects it, so a database log never edits Wallet")
                .check(classes);
    }

    @Test
    @DisplayName("Wallet keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Wallet.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Wallet may change a balance");
        }
    }

    @Test
    @DisplayName("no class reads the system clock: every time comes from the injected Clock")
    void noSystemClock() {
        JavaClasses classes = new ClassFileImporter().importPackages("digitalwallet");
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
