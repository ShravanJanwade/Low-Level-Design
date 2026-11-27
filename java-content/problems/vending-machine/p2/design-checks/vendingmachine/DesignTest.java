package vendingmachine;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.service.VendingMachine;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("VendingMachine keeps every field private")
    void fieldsArePrivate() {
        for (Field field : VendingMachine.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the machine and its states may change it");
        }
    }
}
