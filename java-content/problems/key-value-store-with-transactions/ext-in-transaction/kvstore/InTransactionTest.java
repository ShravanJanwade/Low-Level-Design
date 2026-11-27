package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyValueStore.inTransaction")
class InTransactionTest {
    @Test
    @DisplayName("work that returns is committed")
    void commitsWhenTheWorkReturns() {
        KeyValueStore store = new KeyValueStore();

        store.inTransaction(s -> s.set("ana", "1"));

        assertEquals(Optional.of("1"), store.get("ana"));
        assertEquals(0, store.depth());
    }

    @Test
    @DisplayName("work that throws is rolled back, and the exception reaches the caller")
    void rollsBackWhenTheWorkThrows() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");

        assertThrows(
                IllegalStateException.class,
                () ->
                        store.inTransaction(
                                s -> {
                                    s.set("ana", "2");
                                    throw new IllegalStateException("payment failed");
                                }));

        assertEquals(Optional.of("1"), store.get("ana"));
        assertEquals(0, store.depth(), "the transaction ended, so the lock was given back");
    }
}
