public class Main {
    static class Printer implements AutoCloseable {
        Printer() {
            System.out.println("open");
        }

        @Override
        public void close() {
            System.out.println("close");
        }
    }

    public static void main(String[] args) {
        try (Printer printer = new Printer()) {
            System.out.println("print");
            throw new IllegalStateException("jam");
        } catch (IllegalStateException e) {
            System.out.println("caught " + e.getMessage());
        } finally {
            System.out.println("finally");
        }
    }
}
