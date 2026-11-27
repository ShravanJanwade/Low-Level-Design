package dailygrind.cart;

/** Saves the cart before each change, then undoes the changes one at a time. */
public class Main {
    public static void main(String[] args) {
        Cart cart = new Cart();
        CartHistory history = new CartHistory();

        cart.add("latte");
        history.save(cart);
        cart.add("muffin");
        history.save(cart);
        cart.applyCoupon("WELCOME10");
        System.out.println("now:  " + cart.describe());

        history.undo(cart);
        System.out.println("undo: " + cart.describe());
        history.undo(cart);
        System.out.println("undo: " + cart.describe());
        System.out.println("anything left to undo? " + history.undo(cart));
    }
}
