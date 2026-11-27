import java.util.List;

public class Main {
    interface Entry {
        int count();
    }

    record Item(String name) implements Entry {
        public int count() {
            return 1;
        }
    }

    record Group(List<Entry> entries) implements Entry {
        public int count() {
            int total = 0;
            for (Entry entry : entries) {
                total += entry.count();
            }
            return total;
        }
    }

    public static void main(String[] args) {
        Item latte = new Item("latte");
        Group drinks = new Group(List.of(latte, new Item("mocha")));
        Group menu = new Group(List.of(drinks, drinks, latte));

        System.out.println(drinks.count());
        System.out.println(menu.count());
        System.out.println(new Group(List.of()).count());
    }
}
