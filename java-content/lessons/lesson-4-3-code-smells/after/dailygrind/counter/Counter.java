package dailygrind.counter;

/** The café counter: prices a drink for a customer, to pick up or to deliver. */
public class Counter {
    private static final long LOCAL_DELIVERY_CENTS = 200;
    private static final long FAR_DELIVERY_CENTS = 500;

    public String pickUp(Customer customer, String drink, Size size) {
        long price = priceFor(customer, size);
        return line(customer, drink, size, price) + ", pickup";
    }

    public String deliver(Customer customer, String drink, Size size, Address address) {
        long price = priceFor(customer, size) + deliveryFee(address);
        return line(customer, drink, size, price) + ", to " + address.oneLine();
    }

    private static long priceFor(Customer customer, Size size) {
        long price = size.priceCents();
        return price - price * customer.discountPercent() / 100;
    }

    private static long deliveryFee(Address address) {
        return address.isLocal() ? LOCAL_DELIVERY_CENTS : FAR_DELIVERY_CENTS;
    }

    private static String line(Customer customer, String drink, Size size, long priceCents) {
        return customer.name() + ": " + size.label() + " " + drink + ", " + priceCents + " cents";
    }
}
