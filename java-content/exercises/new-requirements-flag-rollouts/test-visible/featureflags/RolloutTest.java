package featureflags;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Part 2's main cases: flags that are on for some users only. */
@DisplayName("Part 2: rollouts to some users")
class RolloutTest {
    private static final int USERS = 10_000;

    @Test
    @DisplayName("a user-list flag is on only for the listed users")
    void userList() {
        Flag flag = Flag.forUsers("beta-search", Set.of("ana", "fay"));

        assertTrue(flag.isOnFor("ana"));
        assertTrue(flag.isOnFor("fay"));
        assertFalse(flag.isOnFor("chen"));
    }

    @Test
    @DisplayName("a 0% flag is off for every user")
    void zeroPercent() {
        Flag flag = Flag.forPercentage("new-checkout", 0);

        for (int i = 0; i < USERS; i++) {
            assertFalse(flag.isOnFor("user-" + i), "user-" + i + " should not be included at 0%");
        }
    }

    @Test
    @DisplayName("a 100% flag is on for every user")
    void hundredPercent() {
        Flag flag = Flag.forPercentage("new-checkout", 100);

        for (int i = 0; i < USERS; i++) {
            assertTrue(flag.isOnFor("user-" + i), "user-" + i + " should be included at 100%");
        }
    }

    @Test
    @DisplayName("a percentage flag includes a user exactly when floorMod(hashCode, 100) is below the percentage")
    void followsTheHashRule() {
        Flag flag = Flag.forPercentage("new-checkout", 30);

        for (int i = 0; i < 100; i++) {
            String user = "user-" + i;
            boolean expected = Math.floorMod(user.hashCode(), 100) < 30;
            assertEquals(expected, flag.isOnFor(user), user);
        }
    }

    @Test
    @DisplayName("a percentage flag gives the same user the same answer every time")
    void stableAnswer() {
        Flag flag = Flag.forPercentage("new-checkout", 50);
        boolean first = flag.isOnFor("ana");

        for (int i = 0; i < 5; i++) {
            assertEquals(first, flag.isOnFor("ana"));
        }
    }

    @Test
    @DisplayName("the service answers for the new flags without any change")
    void serviceUsesNewFlags() {
        FeatureFlags flags = new FeatureFlags();
        flags.register(Flag.forUsers("beta-search", Set.of("ana")));

        assertTrue(flags.isEnabled("beta-search", "ana"));
        assertFalse(flags.isEnabled("beta-search", "chen"));
    }
}
