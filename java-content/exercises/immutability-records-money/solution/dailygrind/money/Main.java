package dailygrind.money;

/** A customer adds an extra shot to a latte; the menu price should not move. */
public class Main {
    public static void main(String[] args) {
        Menu menu = new Menu();
        menu.setPrice("Latte", new Money(450, "USD"));
        menu.setPrice("Extra shot", new Money(75, "USD"));

        Money latte = menu.priceOf("Latte").orElseThrow();
        Money withShot = latte.plus(menu.priceOf("Extra shot").orElseThrow());
        System.out.println("Latte with an extra shot: " + withShot);
        System.out.println("Latte on the menu: " + menu.priceOf("Latte").orElseThrow());
    }
}
