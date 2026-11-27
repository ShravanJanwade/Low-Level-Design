import java.util.HashSet;
import java.util.Set;

public class Main {
    static final class Cup {
        private final String size;

        Cup(String size) {
            this.size = size;
        }

        @Override
        public int hashCode() {
            return size.hashCode();
        }
        // equals is not overridden
    }

    public static void main(String[] args) {
        Set<Cup> cups = new HashSet<>();
        cups.add(new Cup("large"));
        cups.add(new Cup("large"));
        System.out.println(cups.size());
        System.out.println(cups.contains(new Cup("large")));
    }
}
