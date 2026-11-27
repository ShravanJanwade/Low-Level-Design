package dailygrind.menu;

/** Builds a drinks menu and uses every kind of member the class diagram shows. */
public class Main {
    public static void main(String[] args) {
        Menu<Drink> drinks = new Menu<>();
        drinks.add(new Drink("Latte", 450, 350));
        drinks.add(Drink.small("Espresso", 300));
        System.out.println(drinks.labels());

        Drink cheapest = drinks.cheapest().orElseThrow();
        System.out.println("Cheapest: " + cheapest.label());
        System.out.println("At happy hour: " + cheapest.priceWith(new HappyHour()) + " cents");
        System.out.println("Staff price: " + cheapest.staffPriceCents() + " cents");
        System.out.println("Largest cup: " + Drink.MAX_SIZE_ML + " ml");
    }
}
