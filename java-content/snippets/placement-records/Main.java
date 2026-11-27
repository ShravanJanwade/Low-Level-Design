import java.util.HashSet;
import java.util.Set;

public class Main {
    record Money(long cents, String currency) {}

    public static void main(String[] args) {
        Set<Money> prices = new HashSet<>();
        prices.add(new Money(450, "USD"));
        prices.add(new Money(450, "USD"));
        System.out.println(prices.size());
        System.out.println(new Money(450, "USD").equals(new Money(450, "USD")));
    }
}
