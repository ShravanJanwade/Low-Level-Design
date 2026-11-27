package dailygrind.aviary;

/** A house sparrow: small, quick, and a strong flyer. */
public class Sparrow extends Bird implements Flyer {
    public Sparrow(String name) {
        super(name);
    }

    @Override
    public String fly() {
        return name() + " flies a lap";
    }

    @Override
    public String exercise() {
        return fly();
    }
}
