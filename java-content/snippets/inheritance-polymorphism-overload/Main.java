public class Main {
    static class Drink {
        String steps() {
            return "make a drink";
        }
    }

    static class Latte extends Drink {
        @Override
        String steps() {
            return "pull a shot, steam milk";
        }
    }

    static class Barista {
        String serve(Drink drink) {
            return "drink: " + drink.steps();
        }

        String serve(Latte latte) {
            return "latte: " + latte.steps();
        }
    }

    public static void main(String[] args) {
        Barista barista = new Barista();
        Drink order = new Latte();
        System.out.println(barista.serve(order));
        System.out.println(barista.serve(new Latte()));
    }
}
