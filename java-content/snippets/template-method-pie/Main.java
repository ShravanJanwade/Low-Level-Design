public class Main {
    abstract static class Pie {
        final String bake() {
            return crust() + " + " + filling() + " + " + topping();
        }

        private String crust() {
            return "butter crust";
        }

        abstract String filling();

        String topping() {
            return "no topping";
        }
    }

    static class ApplePie extends Pie {
        @Override
        String filling() {
            return "apple";
        }

        @Override
        String topping() {
            return "crumble";
        }
    }

    static class CherryPie extends Pie {
        @Override
        String filling() {
            return "cherry";
        }

        private String crust() {
            return "almond crust";
        }
    }

    public static void main(String[] args) {
        System.out.println(new ApplePie().bake());
        System.out.println(new CherryPie().bake());
    }
}
