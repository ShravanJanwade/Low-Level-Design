package dailygrind.aviary;

/** A penguin. It cannot fly, so it breaks the promise Bird makes for every bird. */
public class Penguin extends Bird {
    public Penguin(String name) {
        super(name);
    }

    @Override
    public String fly() {
        throw new UnsupportedOperationException(name() + " can't fly");
    }

    public String swim() {
        return name() + " swims a lap";
    }
}
