package dailygrind.office;

import java.util.Objects;

/** Orders beans from the roaster, who still takes orders by fax. It only ever faxes. */
public class SupplierDesk {
    private static final String ROASTER_FAX = "555-0142";

    private final Machine machine;

    public SupplierDesk(Machine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public String orderBeans(String order) {
        return machine.fax(order, ROASTER_FAX);
    }
}
