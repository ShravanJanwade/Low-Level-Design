public class Main {
    interface Item {
        String accept(Printer printer);
    }

    static class Latte implements Item {
        public String accept(Printer printer) {
            return printer.print(this);
        }
    }

    static class Printer {
        String print(Item item) {
            return "some item";
        }

        String print(Latte latte) {
            return "a latte";
        }
    }

    public static void main(String[] args) {
        Printer printer = new Printer();
        Item item = new Latte();
        System.out.println(printer.print(item));
        System.out.println(item.accept(printer));
        Latte latte = new Latte();
        System.out.println(printer.print(latte));
    }
}
