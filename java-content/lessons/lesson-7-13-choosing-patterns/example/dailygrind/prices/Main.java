package dailygrind.prices;

import java.util.Map;

/** Three wrappers that look alike in code, each with a different job. */
public class Main {
    public static void main(String[] args) {
        CafeMenu cafe = new CafeMenu(Map.of("latte", 450L, "tea", 300L));
        Menu cached = new CachingMenu(cafe);
        Menu holiday = new HolidayMenu(cached);
        Menu bottles = new BottleMenu(new BottleSupplier());

        System.out.println("holiday latte: " + holiday.priceCents("latte"));
        System.out.println("holiday latte again: " + holiday.priceCents("latte"));
        System.out.println("real menu lookups: " + cafe.lookups());
        System.out.println("cold brew can: " + bottles.priceCents("cold brew can"));
    }
}
