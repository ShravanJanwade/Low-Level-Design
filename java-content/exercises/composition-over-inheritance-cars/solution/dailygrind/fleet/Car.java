package dailygrind.fleet;

import java.util.Objects;

/** A car built from parts: an engine and a tuning. It delegates to them instead of subclassing. */
public final class Car {
    private final Engine engine;
    private final Tuning tuning;

    public Car(Engine engine, Tuning tuning) {
        this.engine = Objects.requireNonNull(engine, "engine");
        this.tuning = Objects.requireNonNull(tuning, "tuning");
    }

    public int rangeKm() {
        return tuning.adjustRange(engine.rangeKm());
    }

    public int topSpeedKmh() {
        return tuning.topSpeedKmh();
    }

    public String describe() {
        return tuning.label() + " " + engine.label() + " car";
    }
}
