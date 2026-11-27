package carrental.charge;

import carrental.model.ChargeLine;
import java.util.List;

/**
 * What a rental costs, as the lines of its receipt. The rental itself is the first charge; each
 * add-on or fee is a charge that wraps the one before it and adds its own line. Leave this file as it is.
 */
public interface Charge {
    /** Every line of this charge, in the order the receipt prints them. */
    List<ChargeLine> lines();

    /** The sum of every line. */
    default long totalCents() {
        return lines().stream().mapToLong(ChargeLine::cents).sum();
    }
}
