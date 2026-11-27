package dailygrind.staff;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MealCardDesignTest {
    @Test
    @DisplayName("No class in the package has public mutable fields")
    void noPublicMutableFields() {
        for (Class<?> type : List.of(MealCard.class, StaffTill.class, WeeklyAllowance.class)) {
            for (Field field : type.getDeclaredFields()) {
                int modifiers = field.getModifiers();
                boolean publicMutable = Modifier.isPublic(modifiers) && !Modifier.isFinal(modifiers);
                assertFalse(
                        publicMutable,
                        type.getSimpleName() + "." + field.getName() + " is public and can change, so any code can break its rules");
            }
        }
    }

    @Test
    @DisplayName("MealCard's fields are private")
    void fieldsArePrivate() {
        for (Field field : MealCard.class.getDeclaredFields()) {
            if (Modifier.isStatic(field.getModifiers())) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    "Make '" + field.getName() + "' private, so only MealCard's methods can change it");
        }
    }

    @Test
    @DisplayName("MealCard has no setters, only behavior methods")
    void noSetters() {
        for (Method method : MealCard.class.getDeclaredMethods()) {
            assertFalse(
                    Modifier.isPublic(method.getModifiers()) && method.getName().startsWith("set"),
                    "Remove " + method.getName() + ": a setter lets any code put in any balance. Offer spend and topUp instead");
        }
    }

    @Test
    @DisplayName("A meal card's owner never changes")
    void ownerIsFinal() throws NoSuchFieldException {
        Field owner = MealCard.class.getDeclaredField("owner");

        assertTrue(Modifier.isFinal(owner.getModifiers()), "Make 'owner' final: a card belongs to one barista for life");
    }
}
