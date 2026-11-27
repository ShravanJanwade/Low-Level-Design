package dailygrind.cart;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cart snapshots and CartHistory, more cases")
class CartHistoryHiddenTest {
    @Test
    @DisplayName("the same snapshot can be restored twice")
    void restoreTwice() {
        Cart cart = new Cart();
        cart.add("latte", 2);
        Cart.Snapshot snapshot = cart.save();

        cart.restore(snapshot);
        cart.add("latte", 5);
        cart.restore(snapshot);

        assertEquals(2, cart.cupsOf("latte"));
    }

    @Test
    @DisplayName("each undo goes one save further back")
    void undoWalksBack() {
        Cart cart = new Cart();
        CartHistory history = new CartHistory(3);
        history.save(cart);
        cart.add("latte", 1);
        history.save(cart);
        cart.setTip(75);

        history.undo(cart);
        assertEquals("{latte=1}, tip 0", cart.describe());
        history.undo(cart);
        assertEquals("{}, tip 0", cart.describe());
    }

    @Test
    @DisplayName("undo forgets the snapshot it restored")
    void undoShrinksTheHistory() {
        Cart cart = new Cart();
        CartHistory history = new CartHistory(3);
        history.save(cart);
        history.save(cart);

        history.undo(cart);

        assertEquals(1, history.size());
    }

    @Test
    @DisplayName("a history must keep at least one snapshot")
    void limitMustBePositive() {
        assertThrows(IllegalArgumentException.class, () -> new CartHistory(0));
    }

    @Test
    @DisplayName("restore rejects a missing snapshot")
    void restoreRejectsNull() {
        assertThrows(NullPointerException.class, () -> new Cart().restore(null));
    }
}
