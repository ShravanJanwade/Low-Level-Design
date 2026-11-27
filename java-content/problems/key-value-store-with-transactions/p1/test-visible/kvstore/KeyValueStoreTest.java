package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyValueStore")
class KeyValueStoreTest {
    @Test
    @DisplayName("get returns the value that set stored")
    void getReturnsStoredValue() {
        KeyValueStore store = new KeyValueStore();

        store.set("ana", "1");

        assertEquals(Optional.of("1"), store.get("ana"));
    }

    @Test
    @DisplayName("set on an existing key replaces its value")
    void setReplacesValue() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");

        store.set("ana", "5");

        assertEquals(Optional.of("5"), store.get("ana"));
    }

    @Test
    @DisplayName("get on a missing key returns an empty Optional")
    void missingKeyIsEmpty() {
        KeyValueStore store = new KeyValueStore();

        assertEquals(Optional.empty(), store.get("ana"));
    }

    @Test
    @DisplayName("delete removes a key and returns true")
    void deleteRemovesKey() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");

        assertTrue(store.delete("ana"));
        assertEquals(Optional.empty(), store.get("ana"));
    }
}
