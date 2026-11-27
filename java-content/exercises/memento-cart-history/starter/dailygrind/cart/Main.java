package dailygrind.cart;

/** Saves the cart before each change with a history of two, then undoes as far as it can. */
public class Main {
    public static void main(String[] args) {
        Cart cart = new Cart();
        CartHistory history = new CartHistory(2);

        cart.add("latte", 1);
        history.save(cart);
        cart.add("latte", 1);
        history.save(cart);
        cart.setTip(100);
        history.save(cart);
        cart.add("mocha", 2);
        System.out.println("now:  " + cart.describe());

        while (history.undo(cart)) {
            System.out.println("undo: " + cart.describe());
        }
        System.out.println("kept snapshots: " + history.size());
    }
}
