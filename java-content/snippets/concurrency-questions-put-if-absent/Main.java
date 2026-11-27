import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class Main {
    public static void main(String[] args) {
        Map<String, String> holders = new ConcurrentHashMap<>();
        System.out.println(holders.putIfAbsent("A7", "ana"));
        System.out.println(holders.putIfAbsent("A7", "bo"));
        System.out.println(holders.get("A7"));
    }
}
