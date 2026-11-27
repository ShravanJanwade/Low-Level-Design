package dailygrind.shifts;

import java.util.Objects;

/** A piece of café equipment, tracked by its serial number. */
public abstract class Equipment {
    private final String serialNumber;

    protected Equipment(String serialNumber) {
        this.serialNumber = Objects.requireNonNull(serialNumber, "serialNumber");
    }

    public String serialNumber() {
        return serialNumber;
    }
}
