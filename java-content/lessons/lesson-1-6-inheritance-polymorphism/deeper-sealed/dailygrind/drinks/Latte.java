package dailygrind.drinks;

/** non-sealed: Latte reopens the hierarchy, so IcedLatte and others may extend it. */
public non-sealed class Latte extends Drink {
    public Latte() {
        super("Latte");
    }

    @Override
    public String steps() {
        return "pull a shot, steam milk, pour";
    }
}
