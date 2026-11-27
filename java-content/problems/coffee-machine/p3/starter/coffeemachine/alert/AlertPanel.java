package coffeemachine.alert;

import java.util.List;

/** Part 3: the screen on the front of the machine. It shows each low-stock alert as one line. */
public final class AlertPanel implements StockListener {

    @Override
    public void onLowStock(LowStockAlert alert) {
        throw new UnsupportedOperationException("Part 3: keep the alert's describe() line");
    }

    /** Every alert line so far, oldest first. */
    public List<String> messages() {
        throw new UnsupportedOperationException("Part 3: return the lines, read-only");
    }
}
