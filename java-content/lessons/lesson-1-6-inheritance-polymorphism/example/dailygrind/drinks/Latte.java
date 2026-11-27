package dailygrind.drinks;

/** Espresso with steamed milk. Not final: an iced latte is a kind of latte. */
public class Latte extends Drink {
    public Latte() {
        this("Latte", 450);
    }

    protected Latte(String name, long priceCents) {
        super(name, priceCents);
    }

    @Override
    public String steps() {
        return "pull a shot, steam milk, pour";
    }
}
