package dailygrind.menu;

/** A drink on the menu. Every field is public, and sold counts every drink sold. */
public class Drink {
    public String name;
    public long priceCents;
    public static int sold;

    public Drink(String name, long priceCents) {
        this.name = name;
        this.priceCents = priceCents;
    }
}
