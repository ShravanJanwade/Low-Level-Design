package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyValueStore, hidden cases")
class KeyValueStoreHiddenTest {
    @Test
    @DisplayName("delete on a missing key returns false")
    void deleteMissingKey() {
        KeyValueStore store = new KeyValueStore();

        assertFalse(store.delete("ana"));
    }

    @Test
    @DisplayName("a deleted key can be set again")
    void deletedKeyCanBeSetAgain() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.delete("ana");

        store.set("ana", "2");

        assertEquals(Optional.of("2"), store.get("ana"));
    }

    @Test
    @DisplayName("keys are separate: changing one leaves the others alone")
    void keysAreSeparate() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.set("ben", "2");

        store.delete("ana");

        assertEquals(Optional.of("2"), store.get("ben"));
    }

    @Test
    @DisplayName("an empty string is a value like any other")
    void emptyStringIsAValue() {
        KeyValueStore store = new KeyValueStore();

        store.set("ana", "");

        assertEquals(Optional.of(""), store.get("ana"));
    }

    @Test
    @DisplayName("set rejects a null key")
    void setRejectsNullKey() {
        KeyValueStore store = new KeyValueStore();

        assertThrows(NullPointerException.class, () -> store.set(null, "1"));
    }

    @Test
    @DisplayName("set rejects a null value")
    void setRejectsNullValue() {
        KeyValueStore store = new KeyValueStore();

        assertThrows(NullPointerException.class, () -> store.set("ana", null));
    }

    @Test
    @DisplayName("get rejects a null key")
    void getRejectsNullKey() {
        KeyValueStore store = new KeyValueStore();

        assertThrows(NullPointerException.class, () -> store.get(null));
    }

    @Test
    @DisplayName("delete rejects a null key")
    void deleteRejectsNullKey() {
        KeyValueStore store = new KeyValueStore();

        assertThrows(NullPointerException.class, () -> store.delete(null));
    }
}
