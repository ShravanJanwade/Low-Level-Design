package dailygrind.tickets;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class TicketDesignTest {
    @Test
    @DisplayName("TicketService keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : TicketService.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(
                    Modifier.isFinal(modifiers),
                    field.getName() + " should be final; build the shows in the constructor");
        }
    }

    @Test
    @DisplayName("TicketService.book is not a synchronized method, which locks every show at once")
    void bookIsNotSynchronized() throws NoSuchMethodException {
        Method book = TicketService.class.getMethod("book", String.class, int.class, String.class);

        assertFalse(
                Modifier.isSynchronized(book.getModifiers()),
                "A synchronized book() takes the whole service's lock; take only the show's lock");
    }
}
