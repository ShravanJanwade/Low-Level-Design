package dailygrind.cart;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CartHistory")
class CartHistoryTest {
    @Test
    @DisplayName("undo removes the item added after the save")
    void undoRemovesAnItem() {
        Cart cart = new Cart();
        CartHistory history = new CartHistory();
        cart.add("latte");
        history.save(cart);
        cart.add("muffin");

        assertTrue(history.undo(cart));
        assertEquals("[latte]", cart.describe());
    }

    @Test
    @DisplayName("undo removes a coupon applied after the save")
    void undoRemovesACoupon() {
        Cart cart = new Cart();
        CartHistory history = new CartHistory();
        cart.add("latte");
        history.save(cart);
        cart.applyCoupon("WELCOME10");

        history.undo(cart);
        assertEquals("[latte]", cart.describe());
    }

    @Test
    @DisplayName("undo removes a tip added after the save")
    void undoRemovesATip() {
        Cart cart = new Cart();
        CartHistory history = new CartHistory();
        cart.add("latte");
        history.save(cart);
        cart.addTip(50);

        history.undo(cart);
        assertEquals("[latte]", cart.describe());
    }

    @Test
    @DisplayName("undo with nothing saved returns false")
    void nothingToUndo() {
        assertFalse(new CartHistory().undo(new Cart()));
    }
}
