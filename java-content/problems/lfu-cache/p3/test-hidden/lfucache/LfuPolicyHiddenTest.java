package lfucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LfuPolicy, part 1, hidden cases")
class LfuPolicyHiddenTest {

    @Test
    @DisplayName("the policy evicts the key with the lowest count and forgets it")
    void evictsTheLowestCount() {
        LfuPolicy<String> policy = new LfuPolicy<>();
        policy.keyAdded("ana");
        policy.keyAdded("ben");
        policy.keyUsed("ana");

        assertEquals("ben", policy.evict());
        assertEquals(0, policy.frequency("ben"));
        assertEquals(2, policy.frequency("ana"));
    }

    @Test
    @DisplayName("evicting twice in a row still finds the lowest count")
    void evictingTwiceFindsTheNextLowestCount() {
        LfuPolicy<String> policy = new LfuPolicy<>();
        policy.keyAdded("ana");
        policy.keyAdded("ben");
        policy.keyAdded("cara");
        policy.keyUsed("ben");
        policy.keyUsed("cara");
        policy.keyUsed("cara");

        assertEquals("ana", policy.evict());
        assertEquals("ben", policy.evict());
        assertEquals("cara", policy.evict());
    }

    @Test
    @DisplayName("the policy refuses a key it already tracks, and a use of a key it does not track")
    void refusesMisuse() {
        LfuPolicy<String> policy = new LfuPolicy<>();
        policy.keyAdded("ana");

        assertThrows(IllegalArgumentException.class, () -> policy.keyAdded("ana"));
        assertThrows(IllegalArgumentException.class, () -> policy.keyUsed("ben"));
        assertEquals(1, policy.frequency("ana"));
    }

    @Test
    @DisplayName("evicting from an empty policy is refused")
    void evictingFromEmptyIsRefused() {
        LfuPolicy<String> policy = new LfuPolicy<>();
        assertThrows(IllegalStateException.class, policy::evict);

        policy.keyAdded("ana");
        policy.evict();
        assertThrows(IllegalStateException.class, policy::evict);
    }
}
