package dailygrind.loyalty;

import java.util.HashSet;
import java.util.Set;

/** Records compare by their components, so equal ids collapse into one set entry. */
public class Main {
    public static void main(String[] args) {
        Set<CustomerId> visitors = new HashSet<>();
        visitors.add(new CustomerId("C-42"));
        visitors.add(new CustomerId("C-42"));
        System.out.println(visitors.size());
        System.out.println(new CustomerId("C-42"));
    }
}
