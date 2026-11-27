package dailygrind.drinks;

/** Prints the whole menu: every base, milk and serving combined, from one Drink class. */
public class Main {
    public static void main(String[] args) {
        String[] bases = {"latte", "mocha"};
        long[] basePricesCents = {450, 500};

        for (int i = 0; i < bases.length; i++) {
            for (Serving serving : Serving.values()) {
                for (Milk milk : Milk.values()) {
                    Drink drink = new Drink(bases[i], basePricesCents[i], milk, serving);
                    System.out.println(drink.label());
                }
            }
        }
    }
}
