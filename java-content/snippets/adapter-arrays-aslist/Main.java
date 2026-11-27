import java.util.Arrays;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        String[] cups = {"small", "medium", "large"};
        List<String> sizes = Arrays.asList(cups);

        sizes.set(0, "kids");
        System.out.println(cups[0]);
        System.out.println(sizes.size());

        try {
            sizes.add("huge");
        } catch (UnsupportedOperationException e) {
            System.out.println("cannot add");
        }
    }
}
