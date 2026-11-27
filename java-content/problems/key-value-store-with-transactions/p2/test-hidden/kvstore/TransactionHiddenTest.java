package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyValueStore transactions, hidden cases")
class TransactionHiddenTest {
    @Test
    @DisplayName("rollback with no open transaction throws NoTransactionException")
    void rollbackWithoutTransaction() {
        KeyValueStore store = new KeyValueStore();

        assertThrows(NoTransactionException.class, store::rollback);
    }

    @Test
    @DisplayName("commit with no open transaction throws NoTransactionException")
    void commitWithoutTransaction() {
        KeyValueStore store = new KeyValueStore();

        assertThrows(NoTransactionException.class, store::commit);
    }

    @Test
    @DisplayName("depth counts the open transactions")
    void depthCountsOpenTransactions() {
        KeyValueStore store = new KeyValueStore();
        store.begin();
        store.begin();
        int nested = store.depth();
        store.commit();

        assertEquals(List.of(2, 1), List.of(nested, store.depth()));
    }

    @Test
    @DisplayName("a key created in a transaction is gone again after a rollback")
    void createdKeyIsRemovedByRollback() {
        KeyValueStore store = new KeyValueStore();
        store.begin();
        store.set("ana", "1");

        store.rollback();

        assertEquals(Optional.empty(), store.get("ana"));
    }

    @Test
    @DisplayName("a key changed several times rolls back to its value before the transaction")
    void severalChangesRollBackToTheFirstValue() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.begin();
        store.set("ana", "2");
        store.delete("ana");
        store.set("ana", "3");

        store.rollback();

        assertEquals(Optional.of("1"), store.get("ana"));
    }

    @Test
    @DisplayName("the outer transaction keeps its own saved value when an inner one commits")
    void outerKeepsItsSavedValue() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "10");
        store.begin();
        store.set("ana", "20");
        store.begin();
        store.set("ana", "30");
        store.commit();

        store.rollback();

        assertEquals(Optional.of("10"), store.get("ana"));
    }

    @Test
    @DisplayName("once the outermost transaction commits, nothing is left to roll back")
    void outermostCommitIsFinal() {
        KeyValueStore store = new KeyValueStore();
        store.begin();
        store.set("ana", "1");
        store.commit();

        assertThrows(NoTransactionException.class, store::rollback);
        assertEquals(Optional.of("1"), store.get("ana"));
    }

    @Test
    @DisplayName("an empty transaction rolls back without changing anything")
    void emptyTransactionRollsBack() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.begin();

        store.rollback();

        assertEquals(Optional.of("1"), store.get("ana"));
        assertEquals(0, store.depth());
    }

    @Test
    @DisplayName("deleting a missing key inside a transaction changes nothing")
    void deletingMissingKeyChangesNothing() {
        KeyValueStore store = new KeyValueStore();
        store.begin();

        assertFalse(store.delete("ana"));
        store.rollback();
        assertEquals(Optional.empty(), store.get("ana"));
    }

    @Test
    @DisplayName("the worked example: 10, then 20, then 30, roll back to 20 and commit")
    void workedExample() {
        KeyValueStore store = new KeyValueStore();
        store.set("a", "10");
        store.begin();
        store.set("a", "20");
        store.begin();
        store.set("a", "30");
        store.rollback();

        store.commit();

        assertEquals(Optional.of("20"), store.get("a"));
        assertEquals(0, store.depth());
    }
}
