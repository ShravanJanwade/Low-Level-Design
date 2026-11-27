package parkinglot.service;

import java.util.Objects;
import java.util.StringJoiner;
import java.util.concurrent.atomic.AtomicReference;
import parkinglot.model.FreeSpots;
import parkinglot.model.SpotSize;

/** The sign at the entrance: shows the newest free-spot counts it has been told about. */
public final class DisplayBoard implements OccupancyListener {
    private final AtomicReference<FreeSpots> shown = new AtomicReference<>();

    @Override
    public void freeSpotsChanged(FreeSpots update) {
        Objects.requireNonNull(update, "update");
        shown.accumulateAndGet(update, DisplayBoard::newer);
    }

    /** One line for the sign, such as "SMALL 1 | COMPACT 0 | LARGE 2". */
    public String text() {
        FreeSpots current = shown.get();
        if (current == null) {
            return "Waiting for the lot";
        }
        StringJoiner line = new StringJoiner(" | ");
        for (SpotSize size : SpotSize.values()) {
            line.add(size + " " + current.free(size));
        }
        return line.toString();
    }

    /** A late update from a slower gate must never replace a newer one. */
    private static FreeSpots newer(FreeSpots current, FreeSpots update) {
        return current == null || update.version() > current.version() ? update : current;
    }
}
