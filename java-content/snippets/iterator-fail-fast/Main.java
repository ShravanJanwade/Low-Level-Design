import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.Iterator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> rail = new ArrayList<>(List.of("latte", "mocha", "tea"));
        Iterator<String> it = rail.iterator();
        while (it.hasNext()) {
            if (it.next().equals("latte")) {
                it.remove();
            }
        }
        System.out.println(rail);

        try {
            for (String drink : rail) {
                if (drink.equals("mocha")) {
                    rail.add("scone");
                }
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("fail-fast");
        }
        System.out.println(rail.size());
    }
}
