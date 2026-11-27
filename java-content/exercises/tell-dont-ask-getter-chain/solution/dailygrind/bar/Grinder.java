package dailygrind.bar;

import java.util.Objects;

/** Grinds beans from its hopper. */
public final class Grinder {
    private final BeanHopper hopper;

    public Grinder(BeanHopper hopper) {
        this.hopper = Objects.requireNonNull(hopper, "hopper");
    }

    public void grind(int grams) {
        hopper.use(grams);
    }

    public int beanGramsLeft() {
        return hopper.grams();
    }
}
