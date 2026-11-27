package shoppingcart;

import java.util.List;
import shoppingcart.cart.Cart;
import shoppingcart.checkout.Checkout;
import shoppingcart.checkout.Receipt;
import shoppingcart.discount.AllOf;
import shoppingcart.discount.BestOf;
import shoppingcart.discount.BuyOneGetOne;
import shoppingcart.discount.Discount;
import shoppingcart.discount.PercentOff;
import shoppingcart.discount.Saving;
import shoppingcart.model.Category;
import shoppingcart.model.Product;
import shoppingcart.spec.ProductSpec;

/** Runs part 3: the same three offers stacked, best only, and nested as the shop's real rule. */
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
        Discount drinksDeal = new PercentOff("20% off drinks over $10.00", 20, 1000, ProductSpec.inCategory(Category.DRINKS));

        print("Everything stacks", new Checkout(new AllOf(List.of(tenPercent, bakeryDeal, drinksDeal))).total(cart));
        print("Best single offer", new Checkout(new BestOf(List.of(tenPercent, bakeryDeal, drinksDeal))).total(cart));
        Discount shopRule = new BestOf(List.of(new AllOf(List.of(bakeryDeal, drinksDeal)), tenPercent));
        print("The deals together, or 10% off, whichever is better", new Checkout(shopRule).total(cart));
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
