package dailygrind.receipts;

import java.util.List;
import java.util.Objects;

/** Runs a checkout: price, lay out, file. It decides the order of the steps and nothing else. */
public class Till {
    private final BillCalculator calculator;
    private final ReceiptFormatter formatter;
    private final ReceiptArchive archive;

    public Till(BillCalculator calculator, ReceiptFormatter formatter, ReceiptArchive archive) {
        this.calculator = Objects.requireNonNull(calculator, "calculator");
        this.formatter = Objects.requireNonNull(formatter, "formatter");
        this.archive = Objects.requireNonNull(archive, "archive");
    }

    public String checkout(int orderNumber, List<OrderLine> lines) {
        Bill bill = calculator.bill(lines);
        String receipt = formatter.format(orderNumber, bill);
        archive.save(orderNumber, receipt);
        return receipt;
    }
}
