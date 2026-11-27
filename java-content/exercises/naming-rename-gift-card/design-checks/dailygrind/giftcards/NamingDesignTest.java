package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class NamingDesignTest {
    private static final String PACKAGE = "dailygrind.giftcards.";

    @Test
    @DisplayName("GcData is renamed to GiftCard, with no copy of the old class left behind")
    void classIsRenamed() {
        giftCard();
        assertThrows(
                ClassNotFoundException.class,
                () -> Class.forName(PACKAGE + "GcData"),
                "Delete GcData once GiftCard replaces it: two names for one idea confuse readers");
    }

    @Test
    @DisplayName("GiftCard's fields say what they hold: code, balanceCents and paymentCount")
    void fieldsSayWhatTheyHold() {
        Set<String> names = new TreeSet<>();
        for (Field field : giftCard().getDeclaredFields()) {
            if (!Modifier.isStatic(field.getModifiers()) && !field.isSynthetic()) {
                names.add(field.getName());
            }
        }
        assertEquals(
                new TreeSet<>(Set.of("balanceCents", "code", "paymentCount")),
                names,
                "Rename the fields c, b and n to code, balanceCents and paymentCount");
    }

    @Test
    @DisplayName("The 50,000-cent limit has a name: MAX_BALANCE_CENTS")
    void limitHasAName() throws IllegalAccessException {
        Field limit = null;
        try {
            limit = giftCard().getDeclaredField("MAX_BALANCE_CENTS");
        } catch (NoSuchFieldException e) {
            fail("Replace both bare 50_000 literals with one constant named MAX_BALANCE_CENTS");
        }
        int modifiers = limit.getModifiers();
        assertTrue(
                Modifier.isStatic(modifiers) && Modifier.isFinal(modifiers),
                "Make MAX_BALANCE_CENTS static final, so it is one fixed value for every card");
        limit.setAccessible(true);
        assertEquals(50_000L, limit.getLong(null));
    }

    @Test
    @DisplayName("None of the old cryptic method names is left")
    void oldNamesAreGone() {
        Set<String> oldNames = Set.of("add", "sub", "chk", "getB", "getC", "getN");
        for (Method method : giftCard().getDeclaredMethods()) {
            assertFalse(
                    oldNames.contains(method.getName()),
                    "Rename " + method.getName() + "(): its new name should say what it does or answers");
        }
    }

    private static Class<?> giftCard() {
        try {
            return Class.forName(PACKAGE + "GiftCard");
        } catch (ClassNotFoundException e) {
            return fail("Rename the class GcData to GiftCard, in package dailygrind.giftcards");
        }
    }
}
