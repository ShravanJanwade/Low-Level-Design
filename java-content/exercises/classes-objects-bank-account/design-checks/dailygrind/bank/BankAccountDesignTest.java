package dailygrind.bank;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaConstructor;
import com.tngtech.archunit.core.domain.JavaConstructorCall;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class BankAccountDesignTest {
    @Test
    @DisplayName("BankAccount keeps its balance in an instance field, not a static one")
    void noStaticMutableFields() {
        for (Field field : BankAccount.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertFalse(
                    Modifier.isStatic(modifiers) && !Modifier.isFinal(modifiers),
                    "Make '" + field.getName() + "' an instance field: one static field is shared by every account");
        }
    }

    @Test
    @DisplayName("BankAccount's fields are private")
    void fieldsArePrivate() {
        for (Field field : BankAccount.class.getDeclaredFields()) {
            if (Modifier.isStatic(field.getModifiers())) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    "Make '" + field.getName() + "' private, so only BankAccount's own methods can change it");
        }
    }

    @Test
    @DisplayName("The owner-only constructor chains to the full one with this(...)")
    void ownerOnlyConstructorChains() {
        JavaClass account = new ClassFileImporter().importClass(BankAccount.class);
        JavaConstructor ownerOnly = account.getConstructor(String.class);

        boolean chains = ownerOnly.getConstructorCallsFromSelf().stream()
                .anyMatch(BankAccountDesignTest::callsFullConstructor);

        assertTrue(chains, "Start BankAccount(String owner) with this(owner, 0), so the checks live in one constructor");
    }

    private static boolean callsFullConstructor(JavaConstructorCall call) {
        List<String> parameters = call.getTarget().getRawParameterTypes().stream()
                .map(JavaClass::getName)
                .toList();
        return call.getTargetOwner().isEquivalentTo(BankAccount.class)
                && parameters.equals(List.of("java.lang.String", "long"));
    }
}
