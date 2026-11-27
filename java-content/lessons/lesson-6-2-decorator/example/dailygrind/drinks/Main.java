package dailygrind.drinks;

/** Builds a drink one layer at a time, then stacks the same add-on twice. */
public class Main {
    public static void main(String[] args) {
        Drink drink = new Espresso();
        drink = new OatMilk(drink);
        drink = new VanillaSyrup(drink);
        drink = new WhippedCream(drink);
        System.out.println(drink.description() + ": " + drink.priceCents() + " cents");

        Drink sweet = new VanillaSyrup(new VanillaSyrup(new Espresso()));
        System.out.println(sweet.description() + ": " + sweet.priceCents() + " cents");
    }
}
