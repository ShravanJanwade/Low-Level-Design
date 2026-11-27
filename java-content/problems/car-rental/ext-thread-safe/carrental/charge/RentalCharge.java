package carrental.charge;

import carrental.model.ChargeLine;
import java.util.List;

/** The charge every receipt starts from: the car itself, for the days reserved. */
public final class RentalCharge implements Charge {
    private final ChargeLine line;

    public RentalCharge(String item, long cents) {
        this.line = new ChargeLine(item, cents);
    }

    @Override
    public List<ChargeLine> lines() {
        return List.of(line);
    }
}
