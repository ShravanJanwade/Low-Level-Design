package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyValueStore transactions")
class TransactionTest {
    @Test
    @DisplayName("a change inside a transaction can be read right away")
    void changeIsVisibleAtOnce() {
        KeyValueStore store = new KeyValueStore();
        store.begin();

        store.set("ana", "1");

        assertEquals(Optional.of("1"), store.get("ana"));
    }

    @Test
    @DisplayName("a rollback undoes the changes made since begin")
    void rollbackUndoesChanges() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.begin();
        store.set("ana", "2");

        store.rollback();

        assertEquals(Optional.of("1"), store.get("ana"));
    }

    @Test
    @DisplayName("a commit keeps the changes")
    void commitKeepsChanges() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.begin();
        store.set("ana", "2");

        store.commit();

        assertEquals(Optional.of("2"), store.get("ana"));
    }

    @Test
    @DisplayName("rolling back the inner transaction keeps the outer one's changes")
    void innerRollbackKeepsOuterChanges() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "10");
        store.begin();
        store.set("ana", "20");
        store.begin();
        store.set("ana", "30");

        store.rollback();

        assertEquals(Optional.of("20"), store.get("ana"));
        assertEquals(1, store.depth());
    }

    @Test
    @DisplayName("an inner commit hands its changes to the outer transaction, which can undo them")
    void innerCommitCanBeUndoneByOuterRollback() {
        KeyValueStore store = new KeyValueStore();
        store.begin();
        store.begin();
        store.set("cy", "2");
        store.commit();

        store.rollback();

        assertEquals(Optional.empty(), store.get("cy"));
    }

    @Test
    @DisplayName("a rollback brings back a key deleted in the transaction")
    void rollbackRestoresDeletedKey() {
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.begin();
        store.delete("ana");

        store.rollback();

        assertEquals(Optional.of("1"), store.get("ana"));
    }
}
