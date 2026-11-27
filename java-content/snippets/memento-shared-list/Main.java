import java.util.ArrayList;
import java.util.List;

public class Main {
    record Snapshot(List<String> items) {}

    public static void main(String[] args) {
        List<String> cart = new ArrayList<>(List.of("latte"));
        Snapshot shared = new Snapshot(cart);
        Snapshot copied = new Snapshot(List.copyOf(cart));

        cart.add("muffin");

        System.out.println(shared.items());
        System.out.println(copied.items());
    }
}
