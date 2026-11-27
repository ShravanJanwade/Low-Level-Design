package dailygrind.serving;

/** A matching set of serving parts: every part one kit makes belongs to the same family. */
public interface ServingKit {
    Cup cup();

    Cover cover();
}
