package dailygrind.counter;

/** The café counter: prices drinks, applies discounts, charges delivery and writes the receipt line. */
public class Counter {
    public String checkout(Customer customer, String drink, String size,
            String street, String city, String postcode) {
        long price;
        switch (size) {
            case "S":
                price = 350;
                break;
            case "M":
                price = 400;
                break;
            case "L":
                price = 450;
                break;
            case "XL":
                price = 500;
                break;
            default:
                throw new IllegalArgumentException("Unknown size " + size);
        }
        if (customer.isMember() && customer.getVisits() >= 10) {
            price -= price * 10 / 100;
        }
        String where = "pickup";
        if (!street.isEmpty()) {
            price += postcode.startsWith("97") ? 200 : 500;
            where = "to " + street + ", " + city + " " + postcode;
        }
        String label = size.equals("S") ? "small"
                : size.equals("M") ? "medium"
                : size.equals("L") ? "large" : "extra large";
        return customer.getName() + ": " + label + " " + drink + ", " + price + " cents, " + where;
    }
}
