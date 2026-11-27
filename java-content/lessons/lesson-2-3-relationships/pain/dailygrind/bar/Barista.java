package dailygrind.bar;

/** A barista. It extends EspressoMachine so makeLatte can reuse pullShot. */
public class Barista extends EspressoMachine {
    private final String name;

    public Barista(String name) {
        this.name = name;
    }

    public String makeLatte() {
        return name + " made a latte with " + pullShot();
    }
}
