package paymentflow;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.model.Payment;
import paymentflow.service.PaymentService;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("PaymentService keeps every field private")
    void serviceFieldsArePrivate() {
        for (Field field : PaymentService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only PaymentService may change a payment");
        }
    }

    @Test
    @DisplayName("a Payment never changes once made: every field is private and final")
    void paymentIsImmutable() {
        for (Field field : Payment.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            if (Modifier.isStatic(modifiers)) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    field.getName() + " should be private and final: a move makes a new Payment instead");
        }
    }
}
