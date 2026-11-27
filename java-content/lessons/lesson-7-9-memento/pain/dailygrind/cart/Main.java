package dailygrind.cart;

/** Undo works, but the setters it needs are open to every class. */
public class Main {
    public static void main(String[] args) {
        Cart cart = new Cart();
        CartHistory history = new CartHistory();
        cart.add("latte");
        history.save(cart);
        cart.applyCoupon("WELCOME10");
        history.undo(cart);
        System.out.println("after undo: " + cart.describe());

        Cart empty = new Cart();
        empty.setCouponCode("STAFF50"); // meant for undo, but nothing stops this call
        System.out.println("empty cart: " + empty.describe());
    }
}
