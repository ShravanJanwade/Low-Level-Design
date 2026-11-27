package dailygrind.bar;

/** The espresso machine: a grinder with its bean hopper, and a shot counter. */
public class EspressoMachine {
    private final Grinder grinder;
    private final ShotCounter counter = new ShotCounter();

    public EspressoMachine(int beanGrams) {
        this.grinder = new Grinder(new BeanHopper(beanGrams));
    }

    public Grinder getGrinder() {
        return grinder;
    }

    public ShotCounter getCounter() {
        return counter;
    }

    public int beanGramsLeft() {
        return grinder.getHopper().getGrams();
    }

    public int shotsPulled() {
        return counter.getShots();
    }

    /** Grinds one shot's beans and counts the shot. */
    public void pullShot() {
        throw new UnsupportedOperationException(
                "Move the shot logic here from Barista, and tell the parts what to do");
    }
}
