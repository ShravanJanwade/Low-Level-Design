package dailygrind.workshops;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class SharedStateDesignTest {
    @Test
    @DisplayName("BookingService keeps no static field that can change")
    void noStaticMutableState() {
        for (Field field : BookingService.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(
                    !Modifier.isStatic(modifiers) || Modifier.isFinal(modifiers),
                    field.getName()
                            + " is static and can change, so every service and every thread would"
                            + " share it");
        }
    }

    @Test
    @DisplayName("BookingService keeps every field private")
    void privateFields() {
        for (Field field : BookingService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private, so only BookingService can change it");
        }
    }
}
