package dailygrind.storage;

/** Saves two customers and a table, then looks them up. */
public class Main {
    public static void main(String[] args) {
        Repository<Customer, String> customers = new InMemoryRepository<>();
        customers.save(new Customer("C-42", "Ana"));
        customers.save(new Customer("C-43", "Ben"));
        Repository<Table, Integer> tables = new InMemoryRepository<>();
        tables.save(new Table(7, 4));

        System.out.println(customers.findById("C-42").map(Customer::name).orElse("nobody"));
        System.out.println(tables.findById(7).map(table -> table.seats() + " seats").orElse("no table"));
        System.out.println(customers.count() + " customers, " + tables.count() + " table");
    }
}
