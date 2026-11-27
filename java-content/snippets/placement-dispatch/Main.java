public class Main {
    static class Drink {
        String describe() {
            return "drink";
        }
    }

    static class Latte extends Drink {
        @Override
        String describe() {
            return "latte";
        }
    }

    static String label(Drink drink) {
        return "any " + drink.describe();
    }

    static String label(Latte latte) {
        return "just " + latte.describe();
    }

    public static void main(String[] args) {
        Drink drink = new Latte();
        System.out.println(label(drink));
    }
}
