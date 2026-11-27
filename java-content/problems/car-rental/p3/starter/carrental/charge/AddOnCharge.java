package carrental.charge;

import carrental.model.AddOn;
import carrental.model.ChargeLine;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A decorator: the charge it wraps, plus one add-on priced for the days reserved. */
public final class AddOnCharge implements Charge {
    private final Charge inner;
    private final ChargeLine line;

    public AddOnCharge(Charge inner, AddOn addOn, int days) {
        this.inner = Objects.requireNonNull(inner, "inner");
        Objects.requireNonNull(addOn, "addOn");
        this.line = new ChargeLine(addOn.label(), addOn.priceCents(days));
    }

    @Override
    public List<ChargeLine> lines() {
        List<ChargeLine> lines = new ArrayList<>(inner.lines());
        lines.add(line);
        return List.copyOf(lines);
    }
}
