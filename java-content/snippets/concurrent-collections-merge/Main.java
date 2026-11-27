import java.util.concurrent.ConcurrentHashMap;

public class Main {
    public static void main(String[] args) {
        ConcurrentHashMap<String, Integer> stamps = new ConcurrentHashMap<>();

        System.out.println(stamps.merge("maya", 1, Integer::sum));
        System.out.println(stamps.merge("maya", 1, Integer::sum));
        System.out.println(stamps.putIfAbsent("maya", 10));
        System.out.println(stamps.computeIfAbsent("sam", name -> name.length()));
        System.out.println(stamps.merge("sam", 5, (old, extra) -> null));
        System.out.println(stamps.getOrDefault("sam", 0) + " " + stamps.size());
    }
}
