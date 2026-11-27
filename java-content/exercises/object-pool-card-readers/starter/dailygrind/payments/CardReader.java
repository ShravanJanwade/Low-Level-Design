package dailygrind.payments;

/** A paired card reader. Pairing one is slow, so the café keeps a few and shares them. */
public final class CardReader {
    private final int number;

    public CardReader(int number) {
        if (number < 1) {
            throw new IllegalArgumentException("readers are numbered from 1");
        }
        this.number = number;
    }

    public int number() {
        return number;
    }

    @Override
    public String toString() {
        return "reader " + number;
    }
}
