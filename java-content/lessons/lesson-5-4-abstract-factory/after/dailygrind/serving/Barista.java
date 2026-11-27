package dailygrind.serving;

import java.util.Objects;

/** Makes drinks and serves them with the parts of the kit at this station. */
public final class Barista {
    private final ServingKit kit;

    public Barista(ServingKit kit) {
        this.kit = Objects.requireNonNull(kit, "kit");
    }

    public String serve(String drink) {
        Cup cup = kit.cup();
        Cover cover = kit.cover();
        return cup.fill(drink) + ", " + cover.fit();
    }
}
