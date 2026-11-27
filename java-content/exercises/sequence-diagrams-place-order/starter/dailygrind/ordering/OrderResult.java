package dailygrind.ordering;

/** How a place order attempt ended. */
public enum OrderResult {
    PLACED,
    OUT_OF_STOCK,
    PAYMENT_DECLINED
}
