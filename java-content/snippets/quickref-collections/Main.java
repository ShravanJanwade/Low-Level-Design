import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.PriorityQueue;
import java.util.Queue;
import java.util.TreeMap;

/** Generics and the collection methods the app uses, in a café's stock room and pickup line. */
public class Main {
    private static final int SILVER_POINTS = 100;
    private static final int GOLD_POINTS = 250;

    /** A shelf that holds one type of thing. It is Iterable, so it works in a for-each loop. */
    static final class Shelf<T> implements Iterable<T> {
        private final List<T> items = new ArrayList<>();

        void put(T item) {
            items.add(item);
        }

        @Override
        public Iterator<T> iterator() {
            return items.iterator();
        }
    }

    static <T> T firstOr(List<T> items, T fallback) {
        return items.isEmpty() ? fallback : items.get(0);
    }

    static <T extends Comparable<T>> T largest(List<T> items) {
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) {
                best = item;
            }
        }
        return best;
    }

    static long sumOf(List<? extends Number> amounts) {
        long total = 0;
        for (Number amount : amounts) {
            total += amount.longValue();
        }
        return total;
    }

    static void addHouseBlend(List<? super String> beans) {
        beans.add("house blend");
    }

    static long totalCents(long... prices) {
        long total = 0;
        for (long price : prices) {
            total += price;
        }
        return total;
    }

    static void generics() {
        Shelf<String> pastries = new Shelf<>();
        pastries.put("croissant");
        pastries.put("scone");
        for (String pastry : pastries) {
            System.out.println("on the shelf: " + pastry);
        }
        List<String> menu = List.of("latte", "mocha", "flat white");
        System.out.println("first: " + firstOr(menu, "nothing yet"));
        System.out.println("last by name: " + largest(menu));
        List<Integer> cupsPerHour = List.of(40, 55, 38);
        List<Object> beans = new ArrayList<>();
        addHouseBlend(beans);
        System.out.println("cups: " + sumOf(cupsPerHour) + "; beans: " + beans);
        System.out.println("order: " + totalCents(450, 520, 325) + " cents");
    }

    static void stockRoom() {
        Map<String, Integer> stock = new HashMap<>();
        stock.put("beans", 4);
        stock.merge("beans", 2, Integer::sum);
        stock.putIfAbsent("oat milk", 6);
        int cups = stock.getOrDefault("cups", 0);
        System.out.println("beans: " + stock.get("beans") + ", oat milk: " + stock.get("oat milk")
                + ", cups: " + cups);

        Map<String, List<String>> ordersByCustomer = new TreeMap<>();
        ordersByCustomer.computeIfAbsent("Maya", name -> new ArrayList<>()).add("latte");
        ordersByCustomer.computeIfAbsent("Maya", name -> new ArrayList<>()).add("scone");
        System.out.println("orders: " + ordersByCustomer);
    }

    static void pickupLine() {
        List<String> queue = new ArrayList<>(List.of("latte", "iced mocha", "tea", "iced tea"));
        queue.removeIf(drink -> drink.startsWith("iced"));
        List<String> snapshot = List.copyOf(queue);
        List<String> readOnly = Collections.unmodifiableList(queue);
        queue.add("flat white");
        System.out.println("copy: " + snapshot + "; view: " + readOnly);

        Deque<String> undo = new ArrayDeque<>();
        undo.push("add latte");
        undo.push("add scone");
        System.out.println("undo: " + undo.pop());

        Queue<Integer> pickupMinutes = new PriorityQueue<>();
        pickupMinutes.addAll(List.of(15, 5, 10));
        System.out.println("next pickup in " + pickupMinutes.poll() + " minutes");

        Map<String, Integer> arrivals = new LinkedHashMap<>();
        arrivals.put("Ravi", 1);
        arrivals.put("Ana", 2);
        arrivals.put("Maya", 3);
        System.out.println("arrival order: " + arrivals.keySet());
    }

    static void loyaltyTiers() {
        NavigableMap<Integer, String> tiers = new TreeMap<>();
        tiers.put(0, "bronze");
        tiers.put(SILVER_POINTS, "silver");
        tiers.put(GOLD_POINTS, "gold");
        for (int points : List.of(40, 180, 300)) {
            String tier = tiers.floorEntry(points).getValue();
            System.out.println(points + " points: " + tier);
        }
    }

    public static void main(String[] args) {
        generics();
        stockRoom();
        pickupLine();
        loyaltyTiers();
    }
}
