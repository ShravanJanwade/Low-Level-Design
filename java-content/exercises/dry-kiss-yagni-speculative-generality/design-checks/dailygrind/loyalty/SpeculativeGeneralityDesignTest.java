package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class SpeculativeGeneralityDesignTest {
    @Test
    @DisplayName("RewardRule, its one implementation and its factory are gone")
    void noPlugInPointForOneRule() {
        assertGone("RewardRule", "an interface with one implementation is a plug-in point nobody plugs into");
        assertGone("OneStampPerDrink", "one stamp per drink is a single line in LoyaltyCard");
        assertGone("RewardRuleFactory", "a factory that can build only one class is a detour");
    }

    @Test
    @DisplayName("LoyaltyOptions is gone: Daily Grind offers no tiers")
    void noOptionsForImaginaryTiers() {
        assertGone("LoyaltyOptions", "nobody asked for tiers, currencies or expiry, and their guesses hid a bug");
    }

    @Test
    @DisplayName("LoyaltyListener is gone: nothing listens")
    void noListenerWithoutListeners() {
        assertGone("LoyaltyListener", "nothing implements it, and nothing calls addListener");
    }

    @Test
    @DisplayName("LoyaltyCard is built without any configuration")
    void noConfiguration() {
        for (Constructor<?> constructor : LoyaltyCard.class.getDeclaredConstructors()) {
            assertEquals(
                    0,
                    constructor.getParameterCount(),
                    "Remove the constructor that takes " + Arrays.toString(constructor.getParameterTypes()));
        }
    }

    @Test
    @DisplayName("LoyaltyCard's only state is its stamps")
    void onlyStamps() {
        for (Field field : LoyaltyCard.class.getDeclaredFields()) {
            if (!Modifier.isStatic(field.getModifiers())) {
                assertTrue(
                        field.getType().isPrimitive(),
                        "Remove the field " + field.getName() + ": a card only needs to count its stamps");
            }
        }
    }

    private static void assertGone(String simpleName, String why) {
        try {
            Class.forName("dailygrind.loyalty." + simpleName);
        } catch (ClassNotFoundException expected) {
            return;
        }
        fail("Remove " + simpleName + ": " + why);
    }
}
