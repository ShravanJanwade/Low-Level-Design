import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> a = new ArrayList<>(List.of("latte"));
        List<String> b = a;
        List<String> c = new ArrayList<>(a);
        b.add("mocha");
        System.out.println(a.size() + " " + c.size());
        System.out.println(a == b);
        System.out.println(a.equals(c));
    }
}
