package dailygrind.cart;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaMethodCall;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MementoDesignTest {
    @Test
    @DisplayName("Cart.Snapshot has no public methods or constructors, so only Cart can read it")
    void snapshotIsOpaque() {
        for (Method method : Cart.Snapshot.class.getDeclaredMethods()) {
            assertFalse(
                    Modifier.isPublic(method.getModifiers()),
                    "Snapshot." + method.getName() + "() is public, so other classes could read the cart's state");
        }
        for (Constructor<?> constructor : Cart.Snapshot.class.getDeclaredConstructors()) {
            assertTrue(
                    Modifier.isPrivate(constructor.getModifiers()),
                    "Make the Snapshot constructor private: only Cart should create snapshots");
        }
    }

    @Test
    @DisplayName("Cart.Snapshot keeps its fields private and final")
    void snapshotFieldsArePrivateAndFinal() {
        for (Field field : Cart.Snapshot.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    "Make the field '" + field.getName() + "' private final: a snapshot never changes");
        }
    }

    @Test
    @DisplayName("CartHistory calls nothing on Cart except save() and restore()")
    void historyDoesNotReadTheCart() {
        JavaClass history = new ClassFileImporter().importPackagesOf(CartHistory.class).get(CartHistory.class);
        for (JavaMethodCall call : history.getMethodCallsFromSelf()) {
            if (call.getTargetOwner().isEquivalentTo(Cart.class)) {
                assertTrue(
                        Set.of("save", "restore").contains(call.getName()),
                        "CartHistory calls Cart." + call.getName() + "(); a caretaker stores snapshots and never reads the cart's state");
            }
        }
    }
}
