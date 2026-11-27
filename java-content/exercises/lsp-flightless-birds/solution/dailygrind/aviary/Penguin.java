package dailygrind.aviary;

/** A penguin: a bird that swims instead of flying, and never pretends otherwise. */
public class Penguin extends Bird {
    public Penguin(String name) {
        super(name);
    }

    public String swim() {
        return name() + " swims a lap";
    }

    @Override
    public String exercise() {
        return swim();
    }
}
