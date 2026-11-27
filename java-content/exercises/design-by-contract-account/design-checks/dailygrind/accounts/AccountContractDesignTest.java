package dailygrind.accounts;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaCodeUnit;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class AccountContractDesignTest {
    @Test
    @DisplayName("checkInvariant catches a negative amount owed")
    void catchesNegativeOwed() throws ReflectiveOperationException {
        Account account = new Account("Acme Studio", 20_000);
        setField(account, "owedCents", -1L);
        assertInvariantBroken(account, "owed below zero");
    }

    @Test
    @DisplayName("checkInvariant catches an amount owed over the limit")
    void catchesOwedOverLimit() throws ReflectiveOperationException {
        Account account = new Account("Acme Studio", 20_000);
        setField(account, "owedCents", 20_001L);
        assertInvariantBroken(account, "owed above the limit");
    }

    @Test
    @DisplayName("checkInvariant catches a closed account that still owes money")
    void catchesClosedButOwing() throws ReflectiveOperationException {
        Account account = new Account("Acme Studio", 20_000);
        setField(account, "owedCents", 100L);
        setField(account, "closed", true);
        assertInvariantBroken(account, "a closed account that owes 100 cents");
    }

    @Test
    @DisplayName("the constructor and every method that changes the account call checkInvariant")
    void everyChangeChecksTheInvariant() {
        JavaClass account = new ClassFileImporter().importClass(Account.class);
        List<JavaCodeUnit> changers = List.of(
                account.getConstructor(String.class, long.class),
                account.getMethod("charge", long.class),
                account.getMethod("pay", long.class),
                account.getMethod("changeLimit", long.class),
                account.getMethod("close"));
        for (JavaCodeUnit unit : changers) {
            boolean checks = unit.getMethodCallsFromSelf().stream()
                    .anyMatch(call -> call.getTarget().getName().equals("checkInvariant"));
            assertTrue(checks, unit.getName() + " should call checkInvariant() after it changes the account");
        }
    }

    private static void setField(Account account, String name, Object value) throws ReflectiveOperationException {
        Field field = Account.class.getDeclaredField(name);
        field.setAccessible(true);
        field.set(account, value);
    }

    /** Calls the private checkInvariant() on a broken account and expects an IllegalStateException. */
    private static void assertInvariantBroken(Account account, String what) throws ReflectiveOperationException {
        Method check = Account.class.getDeclaredMethod("checkInvariant");
        check.setAccessible(true);
        try {
            check.invoke(account);
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof IllegalStateException) {
                return;
            }
            fail("checkInvariant() should throw IllegalStateException for " + what + ", but threw " + e.getCause());
        }
        fail("checkInvariant() accepted " + what + ": it should throw IllegalStateException");
    }
}
