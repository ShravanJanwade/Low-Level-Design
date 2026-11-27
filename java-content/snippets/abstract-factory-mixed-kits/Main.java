/** Two kits, each making a matching cup and cover. What happens when a caller mixes them? */
public class Main {
    interface Cup {
        String name();
    }

    interface Cover {
        String name();
    }

    interface Kit {
        Cup cup();

        Cover cover();
    }

    static final class DineInKit implements Kit {
        @Override
        public Cup cup() {
            return () -> "mug";
        }

        @Override
        public Cover cover() {
            return () -> "saucer";
        }
    }

    static final class TakeawayKit implements Kit {
        @Override
        public Cup cup() {
            return () -> "paper cup";
        }

        @Override
        public Cover cover() {
            return () -> "lid";
        }
    }

    static String serve(Kit kit) {
        return kit.cup().name() + " + " + kit.cover().name();
    }

    public static void main(String[] args) {
        Kit counter = new DineInKit();
        Kit window = new TakeawayKit();
        System.out.println(serve(counter));
        System.out.println(serve(window));
        System.out.println(counter.cup().name() + " + " + window.cover().name());
    }
}
