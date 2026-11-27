package featureflags;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Part 1's tests. They passed before Part 2 arrived, and they must still pass after it. */
@DisplayName("Part 1: on and off flags")
class FeatureFlagsTest {
    private final FeatureFlags flags = new FeatureFlags();

    @Test
    @DisplayName("an on flag is on for every user")
    void onFlag() {
        flags.register(Flag.on("dark-mode"));

        assertTrue(flags.isEnabled("dark-mode", "ana"));
        assertTrue(flags.isEnabled("dark-mode", "chen"));
    }

    @Test
    @DisplayName("an off flag is off for every user")
    void offFlag() {
        flags.register(Flag.off("new-checkout"));

        assertFalse(flags.isEnabled("new-checkout", "ana"));
        assertFalse(flags.isEnabled("new-checkout", "chen"));
    }

    @Test
    @DisplayName("asking about an unknown flag throws UnknownFlagException")
    void unknownFlag() {
        flags.register(Flag.on("dark-mode"));

        assertThrows(UnknownFlagException.class, () -> flags.isEnabled("dark-mood", "ana"));
    }

    @Test
    @DisplayName("refuses to register the same flag name twice")
    void duplicateName() {
        flags.register(Flag.on("dark-mode"));

        assertThrows(IllegalArgumentException.class, () -> flags.register(Flag.off("dark-mode")));
    }

    @Test
    @DisplayName("lists flag names in alphabetical order")
    void namesInOrder() {
        flags.register(Flag.on("new-checkout"));
        flags.register(Flag.off("dark-mode"));

        assertEquals(List.of("dark-mode", "new-checkout"), List.copyOf(flags.names()));
    }
}
