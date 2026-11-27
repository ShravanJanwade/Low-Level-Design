package dailygrind.prices;

import java.util.Map;

/** A till asks for prices; head office should hear about each drink only once. */
public class Main {
    public static void main(String[] args) {
        HeadOfficeList headOffice = new HeadOfficeList(Map.of("latte", 450L, "mocha", 500L));
        PriceCache cache = new PriceCache(headOffice);

        System.out.println("Latte: " + cache.price("latte"));
        System.out.println("Latte again: " + cache.price("latte"));
        cache.reprice("mocha", 525);
        System.out.println("Mocha after a reprice: " + cache.price("mocha"));
        System.out.println("Calls to head office: " + headOffice.calls());
    }
}
