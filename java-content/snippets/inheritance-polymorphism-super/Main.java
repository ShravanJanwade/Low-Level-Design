public class Main {
    static class Drink {
        String name() {
            return "drink";
        }

        String label() {
            return "Order: " + name();
        }
    }

    static class Latte extends Drink {
        @Override
        String name() {
            return "latte";
        }
    }

    static class IcedLatte extends Latte {
        @Override
        String name() {
            return "iced " + super.name();
        }
    }

    public static void main(String[] args) {
        Drink drink = new IcedLatte();
        System.out.println(drink.label());
        System.out.println(new Drink().label());
    }
}
