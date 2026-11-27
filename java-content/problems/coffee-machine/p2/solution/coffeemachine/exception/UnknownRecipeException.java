package coffeemachine.exception;

/** Thrown when someone orders a drink the machine has no recipe for. Leave this file as it is. */
public final class UnknownRecipeException extends RuntimeException {
    public UnknownRecipeException(String name) {
        super("No recipe called " + name);
    }
}
