package dailygrind.orders.service;

/** Hands out order numbers A-1, A-2 and so on. Package-private: only the service package uses it. */
final class OrderNumbers {
    private int last;

    String next() {
        last++;
        return "A-" + last;
    }
}
