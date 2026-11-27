package dailygrind.storage;

/** Anything with an id of type ID, such as a customer with a String id or a table with a number. */
public interface Identifiable<ID> {
    ID id();
}
