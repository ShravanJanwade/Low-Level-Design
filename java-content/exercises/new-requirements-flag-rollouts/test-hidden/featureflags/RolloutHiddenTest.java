package featureflags;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Part 2, hidden cases")
class RolloutHiddenTest {
    @Test
    @DisplayName("rejects a percentage below 0")
    void belowZero() {
        assertThrows(IllegalArgumentException.class, () -> Flag.forPercentage("new-checkout", -1));
    }

    @Test
    @DisplayName("rejects a percentage above 100")
    void aboveHundred() {
        assertThrows(IllegalArgumentException.class, () -> Flag.forPercentage("new-checkout", 101));
    }

    @Test
    @DisplayName("copies the user list, so changing the original set later has no effect")
    void copiesTheList() {
        Set<String> users = new HashSet<>(Set.of("ana"));
        Flag flag = Flag.forUsers("beta-search", users);

        users.add("chen");

        assertFalse(flag.isOnFor("chen"));
    }

    @Test
    @DisplayName("refuses a missing user list")
    void nullList() {
        assertThrows(NullPointerException.class, () -> Flag.forUsers("beta-search", null));
    }

    @Test
    @DisplayName("raising the percentage only adds users: everyone in at 10% is still in at 20%")
    void rampUpOnlyAdds() {
        Flag tenPercent = Flag.forPercentage("new-checkout", 10);
        Flag twentyPercent = Flag.forPercentage("new-checkout", 20);

        for (int i = 0; i < 1_000; i++) {
            String user = "user-" + i;
            if (tenPercent.isOnFor(user)) {
                assertTrue(twentyPercent.isOnFor(user), user + " was in at 10% but out at 20%");
            }
        }
    }

    @Test
    @DisplayName("turns a 25% flag on for about a quarter of 10,000 users")
    void roughlyAQuarter() {
        Flag flag = Flag.forPercentage("new-checkout", 25);
        int included = 0;
        for (int i = 0; i < 10_000; i++) {
            if (flag.isOnFor("user-" + i)) {
                included++;
            }
        }

        assertTrue(included >= 2_300 && included <= 2_700, "expected about 2,500 users, got " + included);
    }

    @Test
    @DisplayName("still refuses a blank flag name")
    void blankName() {
        assertThrows(IllegalArgumentException.class, () -> Flag.forPercentage(" ", 50));
    }
}
