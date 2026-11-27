package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaCodeUnit;
import com.tngtech.archunit.core.domain.TryCatchBlock;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class InsufficientFundsDesignTest {
    /** Catching any of these would also catch InsufficientFundsException. */
    private static final Set<String> CATCHES_IT =
            Set.of(
                    InsufficientFundsException.class.getName(),
                    RuntimeException.class.getName(),
                    Exception.class.getName(),
                    Throwable.class.getName());

    @Test
    @DisplayName("InsufficientFundsException is unchecked")
    void isUnchecked() {
        assertTrue(
                RuntimeException.class.isAssignableFrom(InsufficientFundsException.class),
                "Extend RuntimeException, so the service in the middle does not have to declare it");
    }

    @Test
    @DisplayName("only the till catches InsufficientFundsException")
    void onlyTheTillCatches() {
        JavaClasses imported = new ClassFileImporter().importPackagesOf(Till.class);
        for (JavaClass type : imported) {
            if (type.getSimpleName().equals("Till") || type.getSimpleName().endsWith("Test")) {
                continue;
            }
            for (JavaCodeUnit unit : type.getCodeUnits()) {
                for (TryCatchBlock block : unit.getTryCatchBlocks()) {
                    for (JavaClass caught : block.getCaughtThrowables()) {
                        assertFalse(
                                CATCHES_IT.contains(caught.getName()),
                                type.getSimpleName() + "." + unit.getName()
                                        + " catches the exception. Let it travel up to the till, the layer that can tell the customer");
                    }
                }
            }
        }
    }

    @Test
    @DisplayName("InsufficientFundsException keeps its data in final fields")
    void finalFields() {
        for (Field field : InsufficientFundsException.class.getDeclaredFields()) {
            if (!Modifier.isStatic(field.getModifiers())) {
                assertTrue(Modifier.isFinal(field.getModifiers()), "Make the field " + field.getName() + " final");
            }
        }
    }
}
