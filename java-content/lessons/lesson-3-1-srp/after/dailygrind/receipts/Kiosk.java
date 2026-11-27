package dailygrind.receipts;

import java.util.List;
import java.util.Objects;

/** The self-service screen. It asks the calculator for the total; nothing is printed or filed. */
public class Kiosk {
    private final BillCalculator calculator;

    public Kiosk(BillCalculator calculator) {
        this.calculator = Objects.requireNonNull(calculator, "calculator");
    }

    public long totalCents(List<OrderLine> lines) {
        return calculator.bill(lines).totalCents();
    }
}
