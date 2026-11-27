package shoppingcart;

import shoppingcart.cart.Cart;
import shoppingcart.checkout.Checkout;
import shoppingcart.checkout.Receipt;
import shoppingcart.discount.BuyOneGetOne;
import shoppingcart.discount.Discount;
import shoppingcart.discount.PercentOff;
import shoppingcart.discount.Saving;
import shoppingcart.model.Category;
import shoppingcart.model.Product;
import shoppingcart.spec.ProductSpec;

/** Runs part 2: one basket priced three ways, with no offer and with each coupon rule. */
public final class Main {
    static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    static final Product SOURDOUGH = new Product("BAK-SOU", "Sourdough loaf", Category.BAKERY, 650);
    static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);
    static final Product MILK = new Product("DAI-MLK", "Whole milk", Category.DAIRY, 210);

    public static void main(String[] args) {
        Cart cart = new Cart();
        cart.add(CROISSANT, 3);
        cart.add(SOURDOUGH, 1);
        cart.add(LATTE, 3);
        cart.add(MILK, 2);

        Discount tenPercent = new PercentOff("10% off orders of $25.00 or more", 10, 2500, ProductSpec.any());
        Discount bakeryDeal = new BuyOneGetOne("Buy one get one free on bakery, sourdough excluded",
                ProductSpec.inCategory(Category.BAKERY).and(ProductSpec.sku(SOURDOUGH.sku()).not()));

        print("No offer", new Checkout(Discount.NONE).total(cart));
        print("Ten percent", new Checkout(tenPercent).total(cart));
        print("Bakery deal", new Checkout(bakeryDeal).total(cart));
    }

    static void print(String title, Receipt receipt) {
        System.out.println(title + ": subtotal " + dollars(receipt.subtotalCents()));
        for (Saving saving : receipt.savings()) {
            System.out.println("  -" + dollars(saving.cents()) + "  " + saving.name());
        }
        System.out.println("  total " + dollars(receipt.totalCents()));
    }

    static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
