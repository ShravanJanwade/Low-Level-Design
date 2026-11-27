package dailygrind.cart;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cart snapshots and CartHistory")
class CartHistoryTest {
    @Test
    @DisplayName("restore puts back the cups and the tip from the snapshot")
    void restoreBringsBackTheState() {
        Cart cart = new Cart();
        cart.add("latte", 2);
        cart.setTip(50);
        Cart.Snapshot snapshot = cart.save();

        cart.add("mocha", 1);
        cart.setTip(200);
        cart.restore(snapshot);

        assertEquals("{latte=2}, tip 50", cart.describe());
    }

    @Test
    @DisplayName("a snapshot does not change when the cart changes later")
    void snapshotKeepsItsOwnCopy() {
        Cart cart = new Cart();
        cart.add("latte", 1);
        Cart.Snapshot snapshot = cart.save();

        cart.add("latte", 3);
        cart.remove("latte");
        cart.restore(snapshot);

        assertEquals(1, cart.cupsOf("latte"));
    }

    @Test
    @DisplayName("undo goes back to the state at the last save")
    void undoGoesBackOneSave() {
        Cart cart = new Cart();
        CartHistory history = new CartHistory(5);
        cart.add("latte", 1);
        history.save(cart);
        cart.add("mocha", 2);

        assertTrue(history.undo(cart));
        assertEquals("{latte=1}, tip 0", cart.describe());
    }

    @Test
    @DisplayName("undo returns false and changes nothing when nothing was saved")
    void nothingToUndo() {
        Cart cart = new Cart();
        cart.add("latte", 1);

        assertFalse(new CartHistory(3).undo(cart));
        assertEquals("{latte=1}, tip 0", cart.describe());
    }

    @Test
    @DisplayName("a history with a limit of 2 keeps only the two newest snapshots")
    void dropsTheOldestSnapshot() {
        Cart cart = new Cart();
        CartHistory history = new CartHistory(2);
        cart.add("latte", 1);
        history.save(cart);
        cart.add("mocha", 1);
        history.save(cart);
        cart.add("chai", 1);
        history.save(cart);

        assertEquals(2, history.size());
        assertTrue(history.undo(cart));
        assertTrue(history.undo(cart));
        assertFalse(history.undo(cart));
        assertEquals("{latte=1, mocha=1}, tip 0", cart.describe());
    }
}
