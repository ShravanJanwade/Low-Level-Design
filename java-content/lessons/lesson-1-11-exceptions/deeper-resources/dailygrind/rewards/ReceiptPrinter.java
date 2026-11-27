package dailygrind.rewards;

/** A receipt printer that must be released after every use, success or failure. */
public final class ReceiptPrinter implements AutoCloseable {
    public ReceiptPrinter() {
        System.out.println("printer: open");
    }

    public void print(String line) {
        System.out.println("printer: " + line);
    }

    @Override
    public void close() {
        System.out.println("printer: closed");
    }
}
