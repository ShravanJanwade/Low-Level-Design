package dailygrind.office;

import java.util.Objects;

/** Orders beans from the roaster, who still takes orders by fax. It depends on the one role it uses. */
public class SupplierDesk {
    private static final String ROASTER_FAX = "555-0142";

    private final Fax fax;

    public SupplierDesk(Fax fax) {
        this.fax = Objects.requireNonNull(fax, "fax");
    }

    public String orderBeans(String order) {
        return fax.fax(order, ROASTER_FAX);
    }
}
