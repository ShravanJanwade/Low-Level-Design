package dailygrind.bar;

/** Grinds beans from its hopper. */
public class Grinder {
    private final BeanHopper hopper;

    public Grinder(BeanHopper hopper) {
        this.hopper = hopper;
    }

    public BeanHopper getHopper() {
        return hopper;
    }
}
