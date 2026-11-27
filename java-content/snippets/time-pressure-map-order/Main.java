import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<Integer, String> byTicket = new LinkedHashMap<>();
        byTicket.put(3, "KA-03");
        byTicket.put(1, "KA-01");
        byTicket.put(2, "KA-02");
        System.out.println(byTicket.keySet());

        Map<Integer, String> sorted = new TreeMap<>(byTicket);
        System.out.println(sorted.keySet());

        byTicket.remove(1);
        byTicket.put(1, "KA-09");
        System.out.println(byTicket.values());
    }
}
