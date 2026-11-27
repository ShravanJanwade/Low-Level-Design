package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("InMemoryPreOrderRepository, more cases")
class InMemoryPreOrderRepositoryHiddenTest {
    @Test
    @DisplayName("saving a pre-order with an existing ID replaces it")
    void saveReplaces() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        PreOrder latte = InMemoryPreOrderRepositoryTest.saveNew(preOrders, "Maya");
        PreOrder changed = new PreOrder(latte.id(), "Maya", "oat latte", LocalTime.of(8, 10));

        preOrders.save(changed);

        assertEquals(1, preOrders.count());
        assertEquals(Optional.of(changed), preOrders.findById(latte.id()));
    }

    @Test
    @DisplayName("delete says whether there was a pre-order to remove")
    void deleteAnswers() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        PreOrder maya = InMemoryPreOrderRepositoryTest.saveNew(preOrders, "Maya");

        assertTrue(preOrders.delete(maya.id()));
        assertFalse(preOrders.delete(maya.id()));
    }

    @Test
    @DisplayName("a customer with no pre-orders gets an empty list")
    void noPreOrders() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        InMemoryPreOrderRepositoryTest.saveNew(preOrders, "Maya");

        assertEquals(List.of(), preOrders.findByCustomer("Sam"));
    }

    @Test
    @DisplayName("the list from findByCustomer cannot be used to change the repository")
    void listIsReadOnly() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        InMemoryPreOrderRepositoryTest.saveNew(preOrders, "Maya");
        List<PreOrder> maya = preOrders.findByCustomer("Maya");

        assertThrows(UnsupportedOperationException.class, () -> maya.clear());
        assertEquals(1, preOrders.count());
    }

    @Test
    @DisplayName("saving null is rejected with a NullPointerException")
    void nullRejected() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();

        assertThrows(NullPointerException.class, () -> preOrders.save(null));
    }

    @Test
    @DisplayName("two repositories count their IDs separately")
    void separateCounters() {
        PreOrderRepository morning = new InMemoryPreOrderRepository();
        PreOrderRepository evening = new InMemoryPreOrderRepository();
        morning.nextId();
        morning.nextId();

        assertEquals("P-1", evening.nextId());
    }
}
