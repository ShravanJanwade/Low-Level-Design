import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class Main {
    record Cup(String size, List<String> extras) {
        Cup {
            size = size.toUpperCase(Locale.ROOT);
            extras = List.copyOf(extras);
        }
    }

    public static void main(String[] args) {
        List<String> extras = new ArrayList<>(List.of("oat milk"));
        Cup a = new Cup("large", extras);
        extras.add("extra shot");
        Cup b = new Cup("LARGE", List.of("oat milk"));
        System.out.println(a.size());
        System.out.println(a.extras());
        System.out.println(a.equals(b));
    }
}
