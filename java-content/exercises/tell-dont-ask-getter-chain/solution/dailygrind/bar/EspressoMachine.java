package dailygrind.bar;

/** The espresso machine: a grinder with its bean hopper, and a shot counter. */
public final class EspressoMachine {
    private static final int GRAMS_PER_SHOT = 18;

    private final Grinder grinder;
    private final ShotCounter counter = new ShotCounter();

    public EspressoMachine(int beanGrams) {
        this.grinder = new Grinder(new BeanHopper(beanGrams));
    }

    public int beanGramsLeft() {
        return grinder.beanGramsLeft();
    }

    public int shotsPulled() {
        return counter.shots();
    }

    /** Grinds one shot's beans and counts the shot. */
    public void pullShot() {
        grinder.grind(GRAMS_PER_SHOT);
        counter.count();
    }
}
