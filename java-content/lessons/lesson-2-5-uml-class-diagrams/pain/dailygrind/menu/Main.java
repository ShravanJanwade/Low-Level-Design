package dailygrind.menu;

/** Two sales at the till and one through the app, all counted in Drink.sold. */
public class Main {
    public static void main(String[] args) {
        Drink latte = new Drink("Latte", 450);
        Drink mocha = new Drink("Mocha", 500);
        new Till().ring(latte);
        new Till().ring(mocha);
        new DeliveryApp().accept(latte);
        System.out.println("Drinks sold today: " + Drink.sold);
    }
}
