package dailygrind.menu;

/** A drink on the menu. Every field is public, and sold counts this drink's sales. */
public class Drink {
    public String name;
    public long priceCents;
    public int sold;

    public Drink(String name, long priceCents) {
        this.name = name;
        this.priceCents = priceCents;
    }
}
