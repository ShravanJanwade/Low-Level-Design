package dailygrind.machine;

import java.util.Objects;

/** The machine's pump: flushes the group head, or pulls a shot once the boiler is hot. */
public final class Pump {
    private static final int SHOT_MILLILITERS = 30;

    private final Boiler boiler;

    public Pump(Boiler boiler) {
        this.boiler = Objects.requireNonNull(boiler, "boiler");
    }

    public String flush() {
        return "group head flushed";
    }

    public String pullShot() {
        if (!boiler.isHot()) {
            throw new IllegalStateException("heat the boiler before pulling a shot");
        }
        return SHOT_MILLILITERS + " ml shot";
    }
}
