public class Main {
    abstract static class Machine {
        private int cups;

        final String brew(String customer) {
            cups++;
            return heat() + ", " + extract(customer) + " (cup " + cups + ")";
        }

        String heat() {
            return "heat water";
        }

        abstract String extract(String customer);
    }

    static class PourOver extends Machine {
        @Override
        String extract(String customer) {
            return "pour slowly for " + customer;
        }
    }

    static class ColdBrew extends Machine {
        @Override
        String heat() {
            return "skip heating";
        }

        @Override
        String extract(String customer) {
            return "steep overnight for " + customer;
        }
    }

    public static void main(String[] args) {
        Machine pourOver = new PourOver();
        Machine coldBrew = new ColdBrew();
        System.out.println(pourOver.brew("Ana"));
        System.out.println(coldBrew.brew("Ben"));
        System.out.println(pourOver.brew("Cai"));
    }
}
