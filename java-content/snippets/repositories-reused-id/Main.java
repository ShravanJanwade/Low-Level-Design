import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

public class Main {
    public static void main(String[] args) {
        Map<String, String> bySize = new LinkedHashMap<>();
        bySize.put("B-" + (bySize.size() + 1), "Maya");
        bySize.put("B-" + (bySize.size() + 1), "Sam");
        bySize.remove("B-1");
        bySize.put("B-" + (bySize.size() + 1), "Lee");
        System.out.println(bySize);

        AtomicLong lastId = new AtomicLong();
        Map<String, String> byCounter = new LinkedHashMap<>();
        byCounter.put("B-" + lastId.incrementAndGet(), "Maya");
        byCounter.put("B-" + lastId.incrementAndGet(), "Sam");
        byCounter.remove("B-1");
        byCounter.put("B-" + lastId.incrementAndGet(), "Lee");
        System.out.println(byCounter);
    }
}
