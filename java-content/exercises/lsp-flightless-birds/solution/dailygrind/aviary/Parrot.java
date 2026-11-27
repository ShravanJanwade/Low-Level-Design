package dailygrind.aviary;

/** A parrot: loud, clever, and a flyer. */
public class Parrot extends Bird implements Flyer {
    public Parrot(String name) {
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
