package carrental.charge;

import carrental.model.ChargeLine;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A decorator: the charge it wraps, plus the late days at their usual price and half again. */
public final class LateReturnFee implements Charge {
    private static final long SURCHARGE_PERCENT = 50;
    private static final long WHOLE = 100;

    private final Charge inner;
    private final ChargeLine line;

    /** latePriceCents is what the late days would cost as ordinary rental days. */
    public LateReturnFee(Charge inner, long latePriceCents) {
        this.inner = Objects.requireNonNull(inner, "inner");
        this.line = new ChargeLine("Late return", latePriceCents * (WHOLE + SURCHARGE_PERCENT) / WHOLE);
    }

    @Override
    public List<ChargeLine> lines() {
        List<ChargeLine> lines = new ArrayList<>(inner.lines());
        lines.add(line);
        return List.copyOf(lines);
    }
}
