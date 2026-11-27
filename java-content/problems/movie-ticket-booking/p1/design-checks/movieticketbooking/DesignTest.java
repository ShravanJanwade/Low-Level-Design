package movieticketbooking;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import movieticketbooking.service.BookingService;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("BookingService keeps every field private")
    void fieldsArePrivate() {
        for (Field field : BookingService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only BookingService may change who has which seat");
        }
    }
}
