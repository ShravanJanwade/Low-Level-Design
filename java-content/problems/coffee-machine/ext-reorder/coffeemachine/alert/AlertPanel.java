package coffeemachine.alert;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** The screen on the front of the machine. It shows each low-stock alert as one line. */
public final class AlertPanel implements StockListener {
    private final List<String> lines = new ArrayList<>();

    @Override
    public void onLowStock(LowStockAlert alert) {
        lines.add(alert.describe());
    }

    /** Every alert line so far, oldest first. */
    public List<String> messages() {
        return Collections.unmodifiableList(lines);
    }
}
