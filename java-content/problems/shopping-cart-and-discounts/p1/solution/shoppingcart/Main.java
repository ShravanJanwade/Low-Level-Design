package shoppingcart;

import shoppingcart.cart.Cart;
import shoppingcart.model.Category;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;

/** Runs part 1: a basket filled, changed, and totalled in cents. */
public final class Main {
    static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    static final Product SOURDOUGH = new Product("BAK-SOU", "Sourdough loaf", Category.BAKERY, 650);
    static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);
    static final Product MILK = new Product("DAI-MLK", "Whole milk", Category.DAIRY, 210);

    public static void main(String[] args) {
        Cart cart = new Cart();
        cart.add(CROISSANT, 2);
        cart.add(LATTE, 1);
        cart.add(SOURDOUGH, 1);
        cart.add(CROISSANT, 1);
        cart.add(MILK, 2);
        cart.changeQuantity(LATTE.sku(), 3);
        cart.remove(MILK.sku());

        for (LineItem item : cart.items()) {
            System.out.println(String.format("%d x %-14s %8s", item.quantity(), item.product().name(), dollars(item.totalCents())));
        }
        System.out.println("Items: " + cart.itemCount());
        System.out.println("Subtotal: " + dollars(cart.subtotalCents()));
    }

    static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
