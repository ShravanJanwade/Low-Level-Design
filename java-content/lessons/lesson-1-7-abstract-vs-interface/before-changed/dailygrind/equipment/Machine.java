package dailygrind.equipment;

/** A brewing machine. Each implementation keeps its own counter and its own brewing steps. */
public interface Machine {
    String name();

    String brew(String drink);

    int cupsBrewed();
}
