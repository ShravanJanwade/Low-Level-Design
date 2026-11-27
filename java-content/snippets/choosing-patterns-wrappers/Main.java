import java.util.HashMap;
import java.util.Map;

public class Main {
    interface Menu {
        long priceCents(String drink);
    }

    static class Kitchen implements Menu {
        int lookups;

        public long priceCents(String drink) {
            lookups++;
            return 400;
        }
    }

    static class Cached implements Menu {
        private final Menu real;
        private final Map<String, Long> cache = new HashMap<>();

        Cached(Menu real) {
            this.real = real;
        }

        public long priceCents(String drink) {
            return cache.computeIfAbsent(drink, real::priceCents);
        }
    }

    static class WithMilk implements Menu {
        private final Menu inner;

        WithMilk(Menu inner) {
            this.inner = inner;
        }

        public long priceCents(String drink) {
            return inner.priceCents(drink) + 60;
        }
    }

    public static void main(String[] args) {
        Kitchen kitchen = new Kitchen();
        Menu menu = new WithMilk(new Cached(kitchen));
        System.out.println(menu.priceCents("latte"));
        System.out.println(menu.priceCents("latte"));
        System.out.println(kitchen.lookups);
    }
}
