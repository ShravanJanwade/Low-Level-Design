package dailygrind.tax;

/** Prices a 12.00 mug for each country the online shop ships to, Japan included. */
public class Main {
    public static void main(String[] args) {
        for (String country : new String[] {"DE", "UK", "US", "JP"}) {
            Checkout checkout = new Checkout(country);
            System.out.println(
                    country + ": pay " + checkout.totalCents(1_200) + " cents, " + checkout.taxLine(1_200));
        }
    }
}
