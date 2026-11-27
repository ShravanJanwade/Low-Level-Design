package dailygrind.drinks;

/** A latte poured over ice. Final: the hierarchy stops here. */
public final class IcedLatte extends Latte {
    public IcedLatte() {
        super("Iced latte", 500);
    }

    @Override
    public String steps() {
        return super.steps() + ", add ice";
    }
}
