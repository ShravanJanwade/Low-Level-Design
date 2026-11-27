package dailygrind.orders;

/** Hands out order numbers to the tills: 1, 2, 3 and so on. */
public final class OrderNumbers {
    private int last;

    public int next() {
        last++;
        return last;
    }
}
